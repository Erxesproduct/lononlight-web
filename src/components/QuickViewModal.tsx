"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ShoppingBag, X } from "lucide-react";
import { formatMnt } from "@/lib/store-config";
import { useStore } from "@/lib/store-context";

export function QuickViewModal() {
  const { quickViewProduct, closeQuickView, addToCart } = useStore();
  if (!quickViewProduct) return null;

  const p = quickViewProduct;
  const firstAvail = p.variants.find((v) => v.inStock);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 130,
        background: "rgba(14, 11, 9, 0.72)",
        backdropFilter: "blur(8px)",
        display: "grid",
        placeItems: "center",
        padding: 20,
      }}
      onClick={closeQuickView}
    >
      <div
        style={{
          width: "min(760px, 100%)",
          background: "var(--ivory-light)",
          border: "1px solid var(--border-gold)",
          borderRadius: 26,
          overflow: "hidden",
          boxShadow: "var(--shadow-float)",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
          position: "relative",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="lo-icon-btn lo-icon-btn-light"
          aria-label="Хаах"
          onClick={closeQuickView}
          style={{ position: "absolute", top: 14, right: 14, zIndex: 5 }}
        >
          <X size={16} />
        </button>

        <div style={{ background: "#ffffff", padding: 24, display: "grid", placeItems: "center", minHeight: 280 }}>
          <img src={p.thumbnail} alt={p.name} style={{ maxHeight: 300, width: "100%", objectFit: "contain" }} />
        </div>

        <div style={{ padding: 26, display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span className="lo-pill" style={{ background: "#f3e6cf", color: "#805a22" }}>{p.brandName}</span>
            <span className="lo-pill" style={{ background: p.inStock ? "#dcfce7" : "#fee2e2", color: p.inStock ? "#15803d" : "#b91c1c" }}>
              {p.inStock ? "Бэлэн" : "Дууссан"}
            </span>
          </div>

          <h2 className="lo-serif" style={{ margin: 0, fontSize: 30, lineHeight: 1.1 }}>{p.name}</h2>

          <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
            <strong style={{ fontSize: 24, color: "#9c6d27" }}>{formatMnt(p.price)}</strong>
            {p.compareAtPrice && (
              <span style={{ fontSize: 15, color: "var(--ink-muted)", textDecoration: "line-through" }}>
                {formatMnt(p.compareAtPrice)}
              </span>
            )}
          </div>

          {p.description && (
            <p style={{ margin: 0, fontSize: 13.5, color: "var(--ink-body)", display: "-webkit-box", WebkitLineClamp: 5, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
              {p.description}
            </p>
          )}

          <div style={{ marginTop: "auto", paddingTop: 12, display: "flex", flexWrap: "wrap", gap: 10 }}>
            <button
              type="button"
              disabled={!p.inStock}
              onClick={() => addToCart(p, 1, firstAvail)}
              className="lo-btn lo-btn-amber"
              style={{ flex: 1, opacity: p.inStock ? 1 : 0.5 }}
            >
              <ShoppingBag size={15} /> {p.inStock ? "Сагсанд нэмэх" : "Дууссан"}
            </button>
            <Link href={`/products/${p.id}`} onClick={closeQuickView} className="lo-btn lo-btn-dark">
              Дэлгэрэнгүй <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
