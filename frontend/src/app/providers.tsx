"use client";

import { Toaster } from "sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Toaster
        theme="dark"
        position="top-right"
        toastOptions={{
          style: {
            background: "#111111",
            border: "1px solid rgba(255,255,255,0.08)",
            color: "#FFFFFF",
            borderRadius: "8px",
            fontSize: "14px",
          },
        }}
      />
    </>
  );
}
