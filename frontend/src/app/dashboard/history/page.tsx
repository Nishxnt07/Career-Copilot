"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { History, Trash2, FileSearch } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { resumeApi } from "@/lib/api";
import { cn, getScoreColor } from "@/lib/utils";

interface Report {
  _id: string;
  title: string;
  atsScore: number;
  matchPercentage?: number;
  createdAt: string;
  resume?: { originalName: string };
}

export default function HistoryPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    resumeApi
      .getReports()
      .then((res) => setReports(res.data.reports || []))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this report?")) return;
    try {
      await resumeApi.deleteReport(id);
      setReports((prev) => prev.filter((r) => r._id !== id));
      toast.success("Report deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div>
      <PageHeader
        title="History"
        description="All ATS analyses and job match reports in one place."
      />

      {loading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-16 rounded-lg" />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <EmptyState
          icon={History}
          title="No reports"
          description="Run an ATS analysis or job match to build your history"
          actionLabel="Analyze resume"
          onAction={() => (window.location.href = "/dashboard/analyzer")}
        />
      ) : (
        <div className="overflow-hidden rounded-lg border border-white/[0.08]">
          <div className="hidden border-b border-white/[0.08] bg-[#111111] px-4 py-3 text-xs font-medium uppercase tracking-wider text-[#666666] sm:grid sm:grid-cols-[1fr_120px_100px_48px]">
            <span>Report</span>
            <span>Document</span>
            <span className="text-right">Score</span>
            <span />
          </div>
          <div className="divide-y divide-white/[0.06] bg-[#111111]">
            {reports.map((r) => (
              <div
                key={r._id}
                className="flex flex-col gap-3 px-4 py-4 sm:grid sm:grid-cols-[1fr_120px_100px_48px] sm:items-center sm:gap-4"
              >
                <Link href={`/dashboard/history/${r._id}`} className="min-w-0 group">
                  <div className="flex items-center gap-3">
                    <FileSearch className="h-4 w-4 shrink-0 text-[#666666]" strokeWidth={1.5} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-white group-hover:underline">
                        {r.title}
                      </p>
                      <p className="text-xs text-[#666666] sm:hidden">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </Link>
                <p className="hidden truncate text-sm text-[#666666] sm:block">
                  {r.resume?.originalName || "—"}
                </p>
                <p
                  className={cn(
                    "text-sm font-medium tabular-nums sm:text-right",
                    getScoreColor(r.matchPercentage ?? r.atsScore)
                  )}
                >
                  {r.matchPercentage ?? r.atsScore}%
                </p>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(r._id)}
                  className="self-end sm:self-center"
                  aria-label="Delete report"
                >
                  <Trash2 className="h-4 w-4 text-[#666666] hover:text-white" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
