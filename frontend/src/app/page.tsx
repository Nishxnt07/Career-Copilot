"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  FileSearch,
  GitCompare,
  MessageSquare,
  ArrowRight,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: FileSearch,
    title: "ATS Resume Analysis",
    desc: "Objective scoring, keyword coverage, and formatting guidance aligned with how recruiters review applications.",
  },
  {
    icon: GitCompare,
    title: "Job Description Matching",
    desc: "Measure fit against any role description and identify gaps before you apply.",
  },
  {
    icon: MessageSquare,
    title: "Interview Preparation",
    desc: "Structured practice for technical, behavioral, and HR questions with clear feedback.",
  },
];

const capabilities = [
  "ATS compatibility scoring",
  "Keyword and skills gap analysis",
  "Job description comparison",
  "Interview question generation",
  "Progress tracking and history",
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-black text-white">
      <header className="sticky top-0 z-50 border-b border-white/[0.08] bg-black/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-white">
              <span className="text-[10px] font-bold text-black">CC</span>
            </div>
            <span className="text-sm font-semibold tracking-tight">Career Copilot</span>
          </Link>
          <nav className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm text-[#666666] transition-colors hover:text-white">
              Product
            </a>
            <a href="#capabilities" className="text-sm text-[#666666] transition-colors hover:text-white">
              Capabilities
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Sign in
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">
                Get started
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <section className="border-b border-white/[0.08] px-4 py-20 sm:px-6 sm:py-28 lg:py-32">
        <div className="mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            <p className="text-label mb-6">Professional career platform</p>
            <h1 className="text-display mb-6 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
              Resume intelligence for serious job seekers
            </h1>
            <p className="mx-auto mb-10 max-w-xl text-base leading-relaxed text-[#666666] sm:text-lg">
              Analyze ATS compatibility, match against job descriptions, and prepare for
              interviews — in one focused workspace built for clarity and results.
            </p>
            <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/register">
                <Button size="lg" className="w-full min-w-[180px] sm:w-auto">
                  Create account
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="lg" className="w-full min-w-[180px] sm:w-auto">
                  Sign in
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="border-b border-white/[0.08] px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-4xl">
          <div className="rounded-lg border border-white/[0.08] bg-[#111111] p-6 sm:p-8">
            <div className="mb-6 flex flex-col gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-label mb-1">Sample report</p>
                <p className="text-3xl font-semibold tabular-nums tracking-tight">87</p>
                <p className="text-sm text-[#666666]">ATS compatibility score</p>
              </div>
              <div className="h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-[#1A1A1A] sm:w-48">
                <div className="h-full w-[87%] rounded-full bg-white" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-label mb-2">Matched</p>
                <div className="flex flex-wrap gap-2">
                  {["React", "TypeScript", "Node.js"].map((k) => (
                    <span
                      key={k}
                      className="rounded-md border border-white/[0.08] bg-[#1A1A1A] px-2 py-1 text-xs text-[#E5E5E5]"
                    >
                      {k}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-label mb-2">To improve</p>
                <div className="flex flex-wrap gap-2">
                  {["System design", "Kubernetes"].map((k) => (
                    <span
                      key={k}
                      className="rounded-md border border-dashed border-white/[0.12] px-2 py-1 text-xs text-[#666666]"
                    >
                      {k}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="px-4 py-20 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 max-w-2xl">
            <p className="text-label mb-3">Product</p>
            <h2 className="text-display text-2xl font-semibold tracking-tight sm:text-3xl">
              Everything required to compete at the highest level
            </h2>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {features.map((f, i) => (
              <motion.article
                key={f.title}
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05, duration: 0.3 }}
                className="rounded-lg border border-white/[0.08] bg-[#111111] p-6 transition-colors hover:border-white/[0.12]"
              >
                <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-md border border-white/[0.08] bg-[#1A1A1A]">
                  <f.icon className="h-4 w-4 text-[#666666]" strokeWidth={1.5} />
                </div>
                <h3 className="mb-2 text-sm font-semibold text-white">{f.title}</h3>
                <p className="text-sm leading-relaxed text-[#666666]">{f.desc}</p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section id="capabilities" className="border-t border-white/[0.08] px-4 py-20 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-12 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-md">
            <p className="text-label mb-3">Capabilities</p>
            <h2 className="text-display mb-4 text-2xl font-semibold tracking-tight">
              Built for recruiters and candidates alike
            </h2>
            <p className="text-sm leading-relaxed text-[#666666]">
              A restrained interface that prioritizes data, readability, and professional
              presentation — no distractions.
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:max-w-md">
            {capabilities.map((item) => (
              <li key={item} className="flex items-center gap-3 text-sm text-[#E5E5E5]">
                <Check className="h-4 w-4 shrink-0 text-white" strokeWidth={2} />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="border-t border-white/[0.08] px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-lg text-center">
          <h2 className="text-display mb-3 text-2xl font-semibold tracking-tight">
            Start with a free account
          </h2>
          <p className="mb-8 text-sm text-[#666666]">
            Full access during beta. No credit card required.
          </p>
          <Link href="/register">
            <Button size="lg">Create account</Button>
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/[0.08] px-4 py-8 text-center text-xs text-[#666666]">
        © {new Date().getFullYear()} Career Copilot
      </footer>
    </div>
  );
}
