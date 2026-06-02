"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Upload, FileSearch, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/ui/page-header";
import { ScoreRing } from "@/components/shared/score-ring";
import { EmptyState } from "@/components/shared/empty-state";
import { resumeApi } from "@/lib/api";
import { cn } from "@/lib/utils";

interface Resume {
  _id: string;
  originalName: string;
}

interface Report {
  atsScore: number;
  missingKeywords: string[];
  foundKeywords: string[];
  skills: { name: string; present: boolean; importance: string }[];
  formattingIssues: string[];
  recommendations: string[];
  summary: string;
  _id: string;
}

export default function AnalyzerPage() {
  const router = useRouter();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [title, setTitle] = useState("");
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [report, setReport] = useState<Report | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const loadResumes = useCallback(() => {
    resumeApi.getAll().then((res) => setResumes(res.data.resumes || []));
  }, []);

  useEffect(() => {
    loadResumes();
  }, [loadResumes]);

  const handleUpload = async (file: File) => {
    if (file.type !== "application/pdf") {
      toast.error("Only PDF files are supported");
      return;
    }
    setUploading(true);
    try {
      const { data } = await resumeApi.upload(file);
      setResumes((prev) => [data.resume, ...prev]);
      setSelectedId(data.resume._id);
      toast.success("Resume uploaded");
    } catch {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedId) {
      toast.error("Select a resume");
      return;
    }
    setAnalyzing(true);
    setReport(null);
    try {
      const { data } = await resumeApi.analyze({
        resumeId: selectedId,
        title: title || undefined,
      });
      setReport(data.report);
      toast.success("Analysis complete");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Analysis failed. Check that the backend is running on port 5000.";
      toast.error(msg);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="ATS Analyzer"
        description="Upload a PDF resume and receive a structured ATS compatibility assessment."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Upload resume</CardTitle>
              <CardDescription>PDF format, maximum 5 MB</CardDescription>
            </CardHeader>
            <CardContent>
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  const file = e.dataTransfer.files[0];
                  if (file) handleUpload(file);
                }}
                className={cn(
                  "flex flex-col items-center justify-center rounded-lg border border-dashed px-6 py-12 transition-colors",
                  dragOver
                    ? "border-white/[0.2] bg-[#111111]"
                    : "border-white/[0.12] bg-transparent"
                )}
              >
                <Upload className="mb-3 h-8 w-8 text-[#666666]" strokeWidth={1.5} />
                <p className="mb-4 text-sm text-[#666666]">Drag and drop or browse</p>
                <input
                  type="file"
                  accept=".pdf"
                  className="hidden"
                  id="resume-upload"
                  onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])}
                />
                <label htmlFor="resume-upload">
                  <Button variant="secondary" disabled={uploading} asChild>
                    <span className="cursor-pointer">
                      {uploading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "Select file"
                      )}
                    </span>
                  </Button>
                </label>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Run analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {resumes.length === 0 ? (
                <EmptyState
                  icon={FileSearch}
                  title="No resumes"
                  description="Upload a PDF to begin analysis"
                />
              ) : (
                <>
                  <div className="space-y-2">
                    <label className="text-label">Resume</label>
                    <select
                      value={selectedId}
                      onChange={(e) => setSelectedId(e.target.value)}
                      className="select-professional"
                    >
                      <option value="">Select document...</option>
                      {resumes.map((r) => (
                        <option key={r._id} value={r._id}>
                          {r.originalName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-label">Report name (optional)</label>
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Senior Engineer — Q2"
                    />
                  </div>
                  <Button
                    className="w-full"
                    onClick={handleAnalyze}
                    disabled={analyzing || !selectedId}
                  >
                    {analyzing ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      "Run ATS analysis"
                    )}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        <div>
          {analyzing && (
            <Card>
              <CardContent className="space-y-4 py-12">
                <p className="text-center text-sm text-[#666666]">Processing document...</p>
                <Progress value={45} />
              </CardContent>
            </Card>
          )}

          {report && !analyzing && (
            <div className="space-y-4">
              <Card>
                <CardContent className="flex flex-col items-center py-8">
                  <ScoreRing score={report.atsScore} size={140} />
                  <p className="mt-6 max-w-sm text-center text-sm leading-relaxed text-[#666666]">
                    {report.summary}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Keywords</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-label mb-2">Present</p>
                    <div className="flex flex-wrap gap-2">
                      {report.foundKeywords?.map((k) => (
                        <Badge key={k} variant="outline">
                          {k}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-label mb-2">Missing</p>
                    <div className="flex flex-wrap gap-2">
                      {report.missingKeywords?.map((k) => (
                        <Badge key={k} variant="muted">
                          {k}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Skills</CardTitle>
                </CardHeader>
                <CardContent className="divide-y divide-white/[0.06]">
                  {report.skills?.map((s) => (
                    <div
                      key={s.name}
                      className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
                    >
                      <span className="text-sm text-[#E5E5E5]">{s.name}</span>
                      <Badge variant={s.present ? "strong" : "outline"}>
                        {s.present ? "Present" : "Missing"} · {s.importance}
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-[#666666]">
                    {report.recommendations?.map((r, i) => (
                      <li key={i} className="leading-relaxed">
                        {r}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Button
                variant="secondary"
                className="w-full"
                onClick={() => router.push(`/dashboard/history/${report._id}`)}
              >
                View full report
              </Button>
            </div>
          )}

          {!report && !analyzing && (
            <EmptyState
              icon={FileSearch}
              title="No results"
              description="Upload a resume and run analysis to view your ATS report"
            />
          )}
        </div>
      </div>
    </div>
  );
}
