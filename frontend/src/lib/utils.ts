import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Professional grayscale score styling */
export function getScoreColor(score: number): string {
  if (score >= 80) return "text-white";
  if (score >= 60) return "text-[#E5E5E5]";
  return "text-[#666666]";
}

export function getScoreMuted(score: number): string {
  if (score >= 80) return "text-white/80";
  if (score >= 60) return "text-[#E5E5E5]/80";
  return "text-[#666666]";
}

export function getChartStroke(score: number): string {
  if (score >= 80) return "#FFFFFF";
  if (score >= 60) return "#E5E5E5";
  return "#666666";
}
