"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { CATALOG } from "@/lib/catalog";
import { formatMnt } from "@/lib/store-config";
import { useStore } from "@/lib/store-context";

export function SearchOverlay() {
  const { isSearchOpen, closeSearch } = useStore();
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return CATALOG.products.filter((p) => p.inStock).slice(0, 6);
    return CATALOG.products
      .filter((p) => `${p.name} ${p.sku} ${p.brandName} ${p.description}`.toLowerCase().includes(q))
      .slice(0, 8);
  }, [query]);

  if (!isSearchOpen) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 120,
        background: "rgba(14, 11, 9, 0.72)",
        backdropFilter: "blur(8px)",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        padding: "64px 16px 24px",
      }}
      onClick={closeSearch}
    >
      <div
        style={{
          width: "min(760px, 100%)",
          background: "var(--ivory-light)",
          border: "1px solid var(--border-gold)",
          borderRadius: 24,
          boxShadow: "var(--shadow-float)",
          overflow: "hidden",
          maxHeight: "82vh",
          display: "flex",
          flexDirection: "column",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border-light)", display: "flex", alignItems: "center", gap: 12, background: "#ffffff" }}>
          <Search size={19} color="#b6873d" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Гэрлийн нэр, төрөл (Arch, Mushroom, Нүдэн, Соронзон, Нарны, Унтраалга)..."
            style={{ flex: 1, border: "none", outline: "none", fontSize: 15, background: "transparent", color: "var(--ink-dark)" }}
          />
          <button type="button" className="lo-icon-btn lo-icon-btn-light" aria-label="Хаах" onClick={closeSearch}>
            <X size={16} />
          </button>
        </div>

        <div style={{ padding: "12px 20px", display: "flex", flexWrap: "wrap", gap: 7, borderBottom: "1px solid var(--border-light)" }}>
          {["Arch", "Mushroom", "Нүдэн", "Соронзон", "Нарны", "Унтраалга", "Разетка"].map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => setQuery(chip)}
              className="lo-pill"
              style={{ background: "#ffffff", border: "1px solid var(--border-light)", color: "var(--ink-dark)", cursor: "pointer", padding: "5px 11px" }}
            >
              {chip}
            </button>
          ))}
        </div>

        <div style={{ padding: "16px 20px 22px", overflowY: "auto", display: "grid", gap: 10 }}>
          {results.map((prod) => (
            <Link
              key={prod.id}
              href={`/products/${prod.id}`}
              onClick={closeSearch}
              style={{ display: "flex", alignItems: "center", gap: 14, padding: 10, borderRadius: 14, background: "#ffffff", border: "1px solid var(--border-light)" }}
            >
              <div style={{ width: 54, height: 54, borderRadius: 10, background: "var(--ivory-light)", padding: 4, flexShrink: 0 }}>
                <img src={prod.thumbnail} alt={prod.name} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: "#a47936" }}>{prod.brandName} · {prod.sku}</div>
                <div style={{ fontSize: 14, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{prod.name}</div>
              </div>
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <strong style={{ fontSize: 14.5 }}>{formatMnt(prod.price)}</strong>
                <div style={{ fontSize: 11, color: prod.inStock ? "#15803d" : "#b91c1c", fontWeight: 700 }}>
                  {prod.inStock ? "Бэлэн" : "Дууссан"}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
