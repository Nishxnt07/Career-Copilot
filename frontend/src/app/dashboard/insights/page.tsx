"use client";

import { useEffect, useState } from "react";
import { Lightbulb, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { resumeApi } from "@/lib/api";

interface Resume {
  _id: string;
  originalName: string;
}

interface Insight {
  _id: string;
  summary: string;
  skillGaps: { skill: string; priority: string; reason: string }[];
  recommendedTechnologies: string[];
  learningRoadmap: { phase: string; items: string[]; duration: string }[];
  careerRecommendations: string[];
  targetRoles: string[];
  createdAt: string;
}

export default function InsightsPage() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [targetRole, setTargetRole] = useState("Software Engineer");
  const [loading, setLoading] = useState(false);
  const [insight, setInsight] = useState<Insight | null>(null);
  const [history, setHistory] = useState<Insight[]>([]);

  useEffect(() => {
    resumeApi.getAll().then((res) => setResumes(res.data.resumes || []));
    resumeApi.getInsights().then((res) => setHistory(res.data.insights || []));
  }, []);

  const handleGenerate = async () => {
    if (!selectedId) {
      toast.error("Select a resume");
      return;
    }
    setLoading(true);
    try {
      const { data } = await resumeApi.generateInsights({
        resumeId: selectedId,
        targetRole,
      });
      setInsight(data.insight);
      setHistory((prev) => [data.insight, ...prev]);
      toast.success("Insights generated");
    } catch {
      toast.error("Generation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Career insights"
        description="Skill gap analysis, technology recommendations, and a structured learning roadmap."
      />

      <Card className="mb-8">
        <CardContent className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-end">
          <div className="flex-1 space-y-2">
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
          <div className="w-full space-y-2 sm:max-w-xs">
            <label className="text-label">Target role</label>
            <Input value={targetRole} onChange={(e) => setTargetRole(e.target.value)} />
          </div>
          <Button onClick={handleGenerate} disabled={loading} className="shrink-0">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Generate"}
          </Button>
        </CardContent>
      </Card>

      {insight && (
        <div className="mb-8 space-y-4">
          <Card>
            <CardContent className="pt-6">
              <p className="text-sm leading-relaxed text-[#E5E5E5]">{insight.summary}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {insight.targetRoles?.map((r) => (
                  <Badge key={r} variant="strong">
                    {r}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Skill gaps</CardTitle>
              </CardHeader>
              <CardContent className="divide-y divide-white/[0.06]">
                {insight.skillGaps?.map((g) => (
                  <div key={g.skill} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-white">{g.skill}</span>
                      <Badge variant="outline">{g.priority}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-[#666666]">{g.reason}</p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Technologies</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {insight.recommendedTechnologies?.map((t) => (
                  <Badge key={t} variant="outline">
                    {t}
                  </Badge>
                ))}
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Learning roadmap</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {insight.learningRoadmap?.map((phase, i) => (
                <div key={i} className="border-l border-white/[0.12] pl-4">
                  <h4 className="text-sm font-medium text-white">{phase.phase}</h4>
                  <p className="text-xs text-[#666666]">{phase.duration}</p>
                  <ul className="mt-2 space-y-1">
                    {phase.items?.map((item) => (
                      <li key={item} className="text-sm text-[#666666]">
                        {item}
                      </li>
                    ))}
                  </ul>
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
                {insight.careerRecommendations?.map((r, i) => (
                  <li key={i} className="leading-relaxed">
                    {r}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}

      {!insight && !loading && (
        <EmptyState
          icon={Lightbulb}
          title="No insights"
          description="Select a resume and generate a career analysis report"
        />
      )}

      {history.length > 0 && (
        <div>
          <h2 className="text-label mb-4">Previous reports</h2>
          <div className="space-y-2">
            {history.slice(0, 5).map((h) => (
              <Card key={h._id} className="p-4">
                <p className="line-clamp-2 text-sm text-[#666666]">{h.summary}</p>
                <p className="mt-2 text-xs text-[#666666]">
                  {new Date(h.createdAt).toLocaleDateString()}
                </p>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
