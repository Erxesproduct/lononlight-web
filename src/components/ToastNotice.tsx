"use client";

import React from "react";
import { Sun } from "lucide-react";
import { useStore } from "@/lib/store-context";

export function ToastNotice() {
  const { toastMessage } = useStore();
  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        position: "fixed",
        bottom: 24,
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 140,
        background: "var(--espresso)",
        color: "var(--ivory)",
        padding: "12px 20px",
        borderRadius: 999,
        border: "1px solid var(--border-gold)",
        boxShadow: "var(--shadow-float)",
        display: "inline-flex",
        alignItems: "center",
        gap: 9,
        fontSize: 13.5,
        fontWeight: 600,
        maxWidth: "calc(100vw - 32px)",
      }}
    >
      <Sun size={15} color="var(--amber)" style={{ flexShrink: 0 }} />
      <span>{toastMessage}</span>
    </div>
  );
}
