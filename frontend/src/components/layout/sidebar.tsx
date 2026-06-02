"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileSearch,
  GitCompare,
  MessageSquare,
  Lightbulb,
  History,
  User,
  LogOut,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/analyzer", label: "ATS Analyzer", icon: FileSearch },
  { href: "/dashboard/match", label: "Job Match", icon: GitCompare },
  { href: "/dashboard/interview", label: "Interview Prep", icon: MessageSquare },
  { href: "/dashboard/insights", label: "Career Insights", icon: Lightbulb },
  { href: "/dashboard/history", label: "History", icon: History },
  { href: "/dashboard/profile", label: "Settings", icon: User },
];

interface SidebarProps {
  collapsed?: boolean;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export function Sidebar({
  collapsed = false,
  mobileOpen = false,
  onMobileClose,
}: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-black/70 transition-opacity duration-200 lg:hidden",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0"
        )}
        onClick={onMobileClose}
        aria-hidden={!mobileOpen}
      />

      <aside
        className={cn(
          "fixed left-0 top-0 z-50 flex h-screen flex-col border-r border-white/[0.08] bg-black transition-all duration-200 ease-out",
          collapsed ? "w-[60px]" : "w-60",
          "max-lg:transition-transform",
          mobileOpen ? "max-lg:translate-x-0" : "max-lg:-translate-x-full",
          "lg:translate-x-0"
        )}
      >
        <div
          className={cn(
            "flex h-14 shrink-0 items-center border-b border-white/[0.08] px-3",
            collapsed ? "justify-center" : "justify-between px-4"
          )}
        >
          <Link
            href="/dashboard"
            className={cn("flex items-center gap-2.5", collapsed && "justify-center")}
            onClick={onMobileClose}
          >
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white">
              <span className="text-[10px] font-bold text-black">CC</span>
            </div>
            {!collapsed && (
              <span className="text-sm font-semibold tracking-tight text-white">
                Career Copilot
              </span>
            )}
          </Link>
          {onMobileClose && (
            <button
              type="button"
              onClick={onMobileClose}
              className="rounded-md p-1.5 text-[#666666] hover:bg-[#1A1A1A] hover:text-white lg:hidden"
              aria-label="Close menu"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onMobileClose}
                title={collapsed ? item.label : undefined}
              >
                <span
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors duration-150",
                    active
                      ? "bg-[#1A1A1A] text-white"
                      : "text-[#666666] hover:bg-[#111111] hover:text-[#E5E5E5]",
                    collapsed && "justify-center px-2"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={active ? 2 : 1.5} />
                  {!collapsed && item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/[0.08] p-3">
          {!collapsed && user && (
            <div className="mb-2 px-3 py-2">
              <p className="truncate text-sm font-medium text-white">{user.name}</p>
              <p className="truncate text-xs text-[#666666]">{user.email}</p>
            </div>
          )}
          <button
            type="button"
            onClick={logout}
            className={cn(
              "flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-[#666666] transition-colors hover:bg-[#111111] hover:text-white",
              collapsed && "justify-center px-2"
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && "Sign out"}
          </button>
        </div>
      </aside>
    </>
  );
}
