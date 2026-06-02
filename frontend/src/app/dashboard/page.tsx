"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FileSearch,
  GitCompare,
  MessageSquare,
  FileText,
  ArrowRight,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/ui/page-header";
import { AnimatedCounter } from "@/components/shared/animated-counter";
import { ScoreRing } from "@/components/shared/score-ring";
import { StatCard } from "@/components/shared/stat-card";
import { resumeApi } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import { cn, getScoreColor } from "@/lib/utils";

interface DashboardData {
  stats: {
    totalResumes: number;
    totalReports: number;
    averageAtsScore: number;
    latestScore: number;
    interviewSessions: number;
    insightsCount: number;
  };
  recentReports: { _id: string; title: string; atsScore: number; createdAt: string }[];
  recentSessions: { _id: string; title: string; progress: number }[];
}

const quickActions = [
  { href: "/dashboard/analyzer", label: "Analyze resume", icon: FileSearch },
  { href: "/dashboard/match", label: "Match job description", icon: GitCompare },
  { href: "/dashboard/interview", label: "Interview prep", icon: MessageSquare },
];

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    resumeApi
      .getDashboard()
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const chartData =
    data?.recentReports
      .slice(0, 8)
      .reverse()
      .map((r, i) => ({
        name: `Report ${i + 1}`,
        score: r.atsScore,
      })) || [];

  return (
    <div>
      <PageHeader
        title={`Good ${getGreeting()}, ${user?.name?.split(" ")[0] || "there"}`}
        description="Overview of your resume analysis and interview preparation activity."
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-[100px] rounded-lg" />
            ))
          : [
              { label: "Resumes", value: data?.stats.totalResumes ?? 0, icon: FileText },
              { label: "Reports", value: data?.stats.totalReports ?? 0, icon: FileSearch },
              {
                label: "Average score",
                value: (
                  <span className={getScoreColor(data?.stats.averageAtsScore ?? 0)}>
                    <AnimatedCounter value={data?.stats.averageAtsScore ?? 0} suffix="%" />
                  </span>
                ),
              },
              {
                label: "Interview sessions",
                value: data?.stats.interviewSessions ?? 0,
                icon: MessageSquare,
              },
            ].map((stat) => (
              <StatCard
                key={stat.label}
                label={stat.label}
                value={stat.value}
                icon={"icon" in stat ? stat.icon : undefined}
              />
            ))}
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Latest ATS score</CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center pb-6">
            {loading ? (
              <Skeleton className="h-[120px] w-[120px] rounded-full" />
            ) : (
              <ScoreRing score={data?.stats.latestScore || 0} />
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Score history</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-52 w-full">
              {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <CartesianGrid stroke="#1A1A1A" strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="name"
                      stroke="#666666"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      stroke="#666666"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        background: "#111111",
                        border: "1px solid rgba(255,255,255,0.08)",
                        borderRadius: "6px",
                        fontSize: "12px",
                      }}
                      labelStyle={{ color: "#666666" }}
                      itemStyle={{ color: "#FFFFFF" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="score"
                      stroke="#FFFFFF"
                      fill="#1A1A1A"
                      strokeWidth={1.5}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-[#666666]">
                  Complete an analysis to view trends
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mb-8">
        <h2 className="text-label mb-4">Quick actions</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {quickActions.map((action) => (
            <Link key={action.href} href={action.href}>
              <Card className="group flex items-center justify-between p-4 transition-colors hover:border-white/[0.12]">
                <div className="flex items-center gap-3">
                  <action.icon className="h-4 w-4 text-[#666666]" strokeWidth={1.5} />
                  <span className="text-sm font-medium text-white">{action.label}</span>
                </div>
                <ArrowRight className="h-4 w-4 text-[#666666] transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
              </Card>
            </Link>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent reports</CardTitle>
            <Link href="/dashboard/history">
              <Button variant="ghost" size="sm">
                View all
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-10" />
                ))}
              </div>
            ) : data?.recentReports?.length ? (
              <div className="divide-y divide-white/[0.06]">
                {data.recentReports.slice(0, 5).map((r) => (
                  <Link
                    key={r._id}
                    href={`/dashboard/history/${r._id}`}
                    className="flex items-center justify-between py-3 first:pt-0 last:pb-0 transition-colors hover:opacity-80"
                  >
                    <span className="truncate text-sm text-[#E5E5E5]">{r.title}</span>
                    <span className={cn("ml-4 shrink-0 text-sm font-medium tabular-nums", getScoreColor(r.atsScore))}>
                      {r.atsScore}%
                    </span>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[#666666]">No reports yet</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Interview progress</CardTitle>
            <Link href="/dashboard/interview">
              <Button variant="ghost" size="sm">
                Open
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            {data?.recentSessions?.length ? (
              data.recentSessions.map((s) => (
                <div key={s._id}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="text-[#E5E5E5]">{s.title}</span>
                    <span className="tabular-nums text-[#666666]">{s.progress}%</span>
                  </div>
                  <div className="h-1 overflow-hidden rounded-full bg-[#1A1A1A]">
                    <div
                      className="h-full rounded-full bg-white transition-all duration-300"
                      style={{ width: `${s.progress}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-[#666666]">No sessions started</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}
