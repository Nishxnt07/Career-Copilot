"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Loader2, Send, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { interviewApi } from "@/lib/api";
import { cn } from "@/lib/utils";

interface Question {
  _id: string;
  question: string;
  category: string;
  difficulty: string;
  sampleAnswer?: string;
  userAnswer?: string;
  feedback?: string;
}

interface Session {
  _id: string;
  title: string;
  role: string;
  progress: number;
  questions: Question[];
}

export default function InterviewSessionPage() {
  const params = useParams();
  const id = params.id as string;
  const [session, setSession] = useState<Session | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    interviewApi
      .get(id)
      .then((res) => {
        setSession(res.data.session);
        const idx = res.data.session.questions.findIndex((q: Question) => !q.userAnswer);
        setActiveIndex(idx >= 0 ? idx : 0);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const currentQ = session?.questions[activeIndex];

  const handleSubmit = async () => {
    if (!answer.trim() || !currentQ) return;
    setSubmitting(true);
    try {
      const { data } = await interviewApi.submitAnswer(id, {
        questionId: currentQ._id,
        answer,
      });
      setSession(data.session);
      setAnswer("");
      toast.success("Feedback saved");
      if (activeIndex < (session?.questions.length || 0) - 1) {
        setActiveIndex(activeIndex + 1);
      }
    } catch {
      toast.error("Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-[#666666]" />
      </div>
    );
  }

  if (!session) return <p className="text-sm text-[#666666]">Session not found</p>;

  return (
    <div>
      <Link
        href="/dashboard/interview"
        className="mb-6 inline-flex items-center gap-2 text-sm text-[#666666] hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        All sessions
      </Link>

      <div className="mb-8 border-b border-white/[0.08] pb-8">
        <h1 className="text-display text-2xl font-semibold tracking-tight">{session.title}</h1>
        <p className="mt-1 text-sm text-[#666666]">{session.role}</p>
        <div className="mt-6 max-w-md">
          <div className="mb-2 flex justify-between text-xs text-[#666666]">
            <span>Progress</span>
            <span className="tabular-nums">{session.progress}%</span>
          </div>
          <Progress value={session.progress} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <Card className="h-fit p-3">
          <p className="text-label mb-2 px-2">Questions</p>
          <nav className="space-y-0.5">
            {session.questions.map((q, i) => (
              <button
                key={q._id}
                type="button"
                onClick={() => setActiveIndex(i)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors",
                  i === activeIndex
                    ? "bg-[#1A1A1A] text-white"
                    : "text-[#666666] hover:bg-[#111111] hover:text-[#E5E5E5]"
                )}
              >
                <span className="tabular-nums text-xs">{i + 1}</span>
                {q.userAnswer && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white" />
                )}
              </button>
            ))}
          </nav>
        </Card>

        {currentQ && (
          <Card>
            <CardHeader>
              <div className="flex flex-wrap gap-2">
                <Badge variant="outline">{currentQ.category}</Badge>
                <Badge variant="muted">{currentQ.difficulty}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="mb-6 text-base leading-relaxed text-white">{currentQ.question}</p>

              {currentQ.userAnswer ? (
                <div className="space-y-4">
                  <div className="rounded-md border border-white/[0.08] bg-[#1A1A1A] p-4">
                    <p className="text-label mb-2">Your response</p>
                    <p className="text-sm leading-relaxed text-[#E5E5E5]">{currentQ.userAnswer}</p>
                  </div>
                  <div className="rounded-md border border-white/[0.08] p-4">
                    <p className="text-label mb-2">Feedback</p>
                    <p className="text-sm leading-relaxed text-[#666666]">{currentQ.feedback}</p>
                  </div>
                  {currentQ.sampleAnswer && (
                    <div className="rounded-md border border-dashed border-white/[0.12] p-4">
                      <p className="text-label mb-2">Reference approach</p>
                      <p className="text-sm leading-relaxed text-[#666666]">
                        {currentQ.sampleAnswer}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <textarea
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    rows={6}
                    className="textarea-professional mb-4"
                    placeholder="Write your response..."
                  />
                  <Button onClick={handleSubmit} disabled={submitting || !answer.trim()}>
                    {submitting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <Send className="h-4 w-4" />
                        Submit
                      </>
                    )}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
