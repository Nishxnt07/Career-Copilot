"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MessageSquare, Loader2, Plus, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { interviewApi } from "@/lib/api";

interface Session {
  _id: string;
  title: string;
  role: string;
  progress: number;
  completed: boolean;
}

export default function InterviewPage() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    role: "",
    title: "",
    jobDescription: "",
    difficulty: "medium",
    count: 8,
  });

  const loadSessions = () => {
    interviewApi.getAll().then((res) => setSessions(res.data.sessions || []));
  };

  useEffect(() => {
    loadSessions();
  }, []);

  const handleCreate = async () => {
    if (!form.role.trim()) {
      toast.error("Role is required");
      return;
    }
    setLoading(true);
    try {
      const { data } = await interviewApi.create({
        role: form.role,
        title: form.title || undefined,
        jobDescription: form.jobDescription,
        difficulty: form.difficulty,
        count: form.count,
        categories: ["technical", "behavioral", "hr"],
      });
      toast.success("Session created");
      setShowForm(false);
      window.location.href = `/dashboard/interview/${data.session._id}`;
    } catch {
      toast.error("Failed to create session");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Interview preparation"
        description="Practice structured questions with feedback tailored to your target role."
        action={
          <Button onClick={() => setShowForm(!showForm)} size="sm">
            <Plus className="h-4 w-4" />
            New session
          </Button>
        }
      />

      {showForm && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>New session</CardTitle>
            <CardDescription>Questions are generated from your role and job description</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label className="text-label">Target role</label>
                <Input
                  placeholder="e.g. Software Engineer"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-label">Session name</label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-label">Difficulty</label>
                <select
                  value={form.difficulty}
                  onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                  className="select-professional"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-label">Question count</label>
                <Input
                  type="number"
                  min={3}
                  max={15}
                  value={form.count}
                  onChange={(e) => setForm({ ...form, count: parseInt(e.target.value) || 8 })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-label">Job description (optional)</label>
              <textarea
                value={form.jobDescription}
                onChange={(e) => setForm({ ...form, jobDescription: e.target.value })}
                rows={4}
                className="textarea-professional"
              />
            </div>
            <Button onClick={handleCreate} disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Generate questions"}
            </Button>
          </CardContent>
        </Card>
      )}

      {sessions.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No sessions"
          description="Create a session to begin structured interview practice"
          actionLabel="New session"
          onAction={() => setShowForm(true)}
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {sessions.map((s) => (
            <Link key={s._id} href={`/dashboard/interview/${s._id}`}>
              <Card className="group p-5 transition-colors hover:border-white/[0.12]">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-semibold text-white">{s.title}</h3>
                    <p className="mt-1 text-sm text-[#666666]">{s.role}</p>
                    <Badge variant="outline" className="mt-3">
                      {s.completed ? "Complete" : "In progress"}
                    </Badge>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#666666] group-hover:text-white" />
                </div>
                <div className="mt-4">
                  <div className="mb-2 flex justify-between text-xs text-[#666666]">
                    <span>Progress</span>
                    <span className="tabular-nums">{s.progress}%</span>
                  </div>
                  <Progress value={s.progress} />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
