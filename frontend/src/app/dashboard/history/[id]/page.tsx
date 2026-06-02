"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScoreRing } from "@/components/shared/score-ring";
import { resumeApi } from "@/lib/api";

interface Report {
  title: string;
  atsScore: number;
  matchPercentage?: number;
  summary: string;
  missingKeywords: string[];
  foundKeywords: string[];
  skills: { name: string; present: boolean; importance: string }[];
  formattingIssues: string[];
  recommendations: string[];
  resume?: { originalName: string };
  createdAt: string;
}

export default function ReportDetailPage() {
  const params = useParams();
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    resumeApi
      .getReport(params.id as string)
      .then((res) => setReport(res.data.report))
      .finally(() => setLoading(false));
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#666666]" />
      </div>
    );
  }

  if (!report) return <p className="text-sm text-[#666666]">Report not found</p>;

  const score = report.matchPercentage ?? report.atsScore;

  return (
    <div>
      <Link
        href="/dashboard/history"
        className="mb-6 inline-flex items-center gap-2 text-sm text-[#666666] hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        History
      </Link>

      <div className="mb-8 border-b border-white/[0.08] pb-8">
        <h1 className="text-display text-2xl font-semibold tracking-tight">{report.title}</h1>
        <p className="mt-2 text-sm text-[#666666]">
          {report.resume?.originalName} · {new Date(report.createdAt).toLocaleString()}
        </p>
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-[200px_1fr]">
        <Card className="flex items-center justify-center p-6">
          <ScoreRing score={score} size={140} />
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-relaxed text-[#666666]">{report.summary}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Keywords found</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {report.foundKeywords?.map((k) => (
              <Badge key={k} variant="outline">
                {k}
              </Badge>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Missing keywords</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {report.missingKeywords?.map((k) => (
              <Badge key={k} variant="muted">
                {k}
              </Badge>
            ))}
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
                  {s.present ? "Yes" : "No"} · {s.importance}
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
              {report.formattingIssues?.map((f, i) => (
                <li key={`f-${i}`} className="leading-relaxed text-[#E5E5E5]">
                  {f}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
