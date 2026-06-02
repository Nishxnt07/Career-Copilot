"use client";

import { useEffect, useState } from "react";
import { Loader2, Target } from "lucide-react";
import { toast } from "sonner";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { resumeApi } from "@/lib/api";
import { cn, getScoreColor } from "@/lib/utils";

interface Resume {
  _id: string;
  originalName: string;
}

export default function MatchPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    match: {
      matchPercentage: number;
      missingSkills: string[];
      keywordGaps: string[];
      suggestedImprovements: string[];
      strengths: string[];
    };
  } | null>(null);

  useEffect(() => {
    resumeApi.getAll().then((res) => setResumes(res.data.resumes || []));
  }, []);

  const handleMatch = async () => {
    if (!selectedId || !jobDescription.trim()) {
      toast.error("Resume and job description are required");
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const { data } = await resumeApi.match({
        resumeId: selectedId,
        jobDescription,
        title: title || undefined,
        company: company || undefined,
      });
      setResult(data);
      toast.success("Match analysis complete");
    } catch {
      toast.error("Match failed");
    } finally {
      setLoading(false);
    }
  };

  const matchPct = result?.match?.matchPercentage ?? 0;

  return (
    <div>
      <PageHeader
        title="Job match"
        description="Compare your resume against a job description and identify alignment gaps."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Configuration</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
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
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-label">Role title</label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-label">Company</label>
                <Input value={company} onChange={(e) => setCompany(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-label">Job description</label>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                rows={10}
                className="textarea-professional"
                placeholder="Paste the full job description..."
              />
            </div>
            <Button className="w-full" onClick={handleMatch} disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Target className="h-4 w-4" />
                  Compare
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <div>
          {loading && (
            <Card>
              <CardContent className="flex min-h-[280px] items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-[#666666]" />
              </CardContent>
            </Card>
          )}

          {result && !loading && (
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Match score</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className={cn("text-5xl font-semibold tabular-nums tracking-tight", getScoreColor(matchPct))}>
                    {matchPct}%
                  </p>
                  <Progress value={matchPct} className="mt-4" />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Strengths</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  {result.match?.strengths?.map((s) => (
                    <Badge key={s} variant="strong">
                      {s}
                    </Badge>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Missing skills</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  {result.match?.missingSkills?.map((s) => (
                    <Badge key={s} variant="outline">
                      {s}
                    </Badge>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Keyword gaps</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  {result.match?.keywordGaps?.map((k) => (
                    <Badge key={k} variant="muted">
                      {k}
                    </Badge>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-[#666666]">
                    {result.match?.suggestedImprovements?.map((item, i) => (
                      <li key={i} className="leading-relaxed">
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          )}

          {!result && !loading && (
            <EmptyState
              icon={Target}
              title="No comparison yet"
              description="Select a resume and paste a job description to generate a match report"
            />
          )}
        </div>
      </div>
    </div>
  );
}
