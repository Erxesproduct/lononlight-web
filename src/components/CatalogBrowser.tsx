"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { CATALOG, CATEGORY_IDS } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";

type SortKey = "newest" | "price_asc" | "price_desc" | "discount";

const MAIN_CATS = [
  { id: 0, label: "Бүгд" },
  { id: CATEGORY_IDS.LIGHT_LAB, label: "Гоёлын гэрэл (Light Lab)" },
  { id: CATEGORY_IDS.LONON_LIGHT, label: "Архитектурын гэрэл" },
  { id: CATEGORY_IDS.SOLAR_LIGHTS, label: "Нарны гэрэл" },
  { id: CATEGORY_IDS.SWITCHES_SOCKETS, label: "Унтраалга, розетка" },
  { id: CATEGORY_IDS.MAGNETIC_TRACK, label: "Соронзон замтай" },
  { id: CATEGORY_IDS.ANTI_GLARE_SPOT, label: "Нүдэн гэрэл" },
  { id: CATEGORY_IDS.LED_STRIP, label: "Туузан гэрэл" },
  { id: CATEGORY_IDS.OFFICE_LIGHT, label: "Оффис & Сургууль" },
];

const ATM_OPTIONS = [
  { key: "", label: "Бүх уур амьсгал" },
  { key: "warm-cozy", label: "Warm & Cozy" },
  { key: "minimal-modern", label: "Minimal & Modern" },
  { key: "artistic-sculptural", label: "Artistic & Sculptural" },
  { key: "bright-functional", label: "Bright & Functional" },
  { key: "outdoor-garden", label: "Outdoor & Garden" },
];

export function CatalogBrowser() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Single source of truth from URL searchParams -> instant switching between any header menu links
  const categoryId = Number(searchParams.get("category") || 0);
  const atmosphere = searchParams.get("atmosphere") || "";
  const inStockOnly = searchParams.get("stock") === "1";
  const saleOnly = searchParams.get("sale") === "1";
  const sortBy = (searchParams.get("sort") as SortKey) || "newest";
  const urlQuery = searchParams.get("q") || "";

  const [queryInput, setQueryInput] = useState(urlQuery);
  const [prevUrlQuery, setPrevUrlQuery] = useState(urlQuery);

  if (urlQuery !== prevUrlQuery) {
    setPrevUrlQuery(urlQuery);
    setQueryInput(urlQuery);
  }

  function updateParams(updates: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v === null || v === "" || v === "0") next.delete(k);
      else next.set(k, v);
    }
    const qs = next.toString();
    router.replace(qs ? `/products?${qs}` : "/products", { scroll: false });
  }

  const filtered = useMemo(() => {
    const q = queryInput.trim().toLowerCase();
    const list = CATALOG.products.filter((p) => {
      if (categoryId > 0 && !p.categoryIds.includes(categoryId)) return false;
      if (atmosphere && !p.atmospheres.includes(atmosphere)) return false;
      if (inStockOnly && !p.inStock) return false;
      if (saleOnly && p.discountPercent <= 0) return false;
      if (q) {
        const hay = `${p.name} ${p.sku} ${p.brandName} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "price_asc") return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "price_desc") return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === "discount") return [...list].sort((a, b) => b.discountPercent - a.discountPercent);
    return [...list].sort((a, b) => b.id - a.id);
  }, [categoryId, atmosphere, inStockOnly, saleOnly, queryInput, sortBy]);

  function resetFilters() {
    setQueryInput("");
    router.replace("/products", { scroll: false });
  }

  const hasActive = categoryId > 0 || atmosphere !== "" || inStockOnly || saleOnly || queryInput.trim() !== "";

  return (
    <div>
      <div className="lo-card" style={{ marginBottom: 26, padding: 20 }}>
        <div className="lo-filter-top-row">
          <div style={{ position: "relative" }}>
            <Search size={16} color="var(--ink-muted)" style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" }} />
            <input
              type="text"
              className="lo-input"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Гэрлийн нэр, код, төрлөөр хайх..."
              style={{ paddingLeft: 40 }}
            />
          </div>

          <label style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "10px 13px", borderRadius: 12, background: inStockOnly ? "#fbf2e1" : "var(--ivory-light)", border: `1.5px solid ${inStockOnly ? "var(--champagne)" : "var(--border-light)"}`, fontSize: 12.5, fontWeight: 700, cursor: "pointer" }}>
            <input type="checkbox" checked={inStockOnly} onChange={(e) => updateParams({ stock: e.target.checked ? "1" : null })} />
            Зөвхөн бэлэн ({CATALOG.stats.inStockProducts})
          </label>

          <label style={{ display: "inline-flex", alignItems: "center", gap: 7, padding: "10px 13px", borderRadius: 12, background: saleOnly ? "#fbf2e1" : "var(--ivory-light)", border: `1.5px solid ${saleOnly ? "var(--champagne)" : "var(--border-light)"}`, fontSize: 12.5, fontWeight: 700, cursor: "pointer" }}>
            <input type="checkbox" checked={saleOnly} onChange={(e) => updateParams({ sale: e.target.checked ? "1" : null })} />
            Хямдрал ({CATALOG.stats.saleProducts})
          </label>

          <select aria-label="Эрэмбэлэх" className="lo-input" value={sortBy} onChange={(e) => updateParams({ sort: e.target.value })} style={{ width: "auto", minWidth: 175 }}>
            <option value="newest">Шинэ нь эхэндээ</option>
            <option value="price_asc">Үнэ: Багаас их рүү</option>
            <option value="price_desc">Үнэ: Ихээс бага руу</option>
            <option value="discount">Хамгийн их хямдралтай</option>
          </select>
        </div>

        <div style={{ marginTop: 14, display: "flex", flexWrap: "wrap", gap: 7, alignItems: "center" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 800, color: "var(--ink-muted)", marginRight: 4 }}>
            <SlidersHorizontal size={13} /> АНГИЛАЛ:
          </span>
          {MAIN_CATS.map((c) => {
            const active = categoryId === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => updateParams({ category: c.id === 0 ? null : String(c.id), atmosphere: null })}
                style={{
                  padding: "6px 13px",
                  borderRadius: 999,
                  border: `1px solid ${active ? "var(--espresso)" : "var(--border-light)"}`,
                  background: active ? "var(--espresso)" : "var(--ivory-light)",
                  color: active ? "var(--ivory)" : "var(--ink-dark)",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {c.label}
              </button>
            );
          })}
        </div>

        <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px dashed var(--border-light)", display: "flex", flexWrap: "wrap", gap: 7, alignItems: "center" }}>
          <span style={{ fontSize: 11, fontWeight: 800, color: "var(--ink-muted)", marginRight: 4 }}>УУР АМЬСГАЛ:</span>
          {ATM_OPTIONS.map((a) => {
            const active = atmosphere === a.key;
            return (
              <button
                key={a.key || "all"}
                type="button"
                onClick={() => updateParams({ atmosphere: a.key || null })}
                style={{
                  padding: "5px 12px",
                  borderRadius: 999,
                  border: `1px solid ${active ? "var(--champagne)" : "var(--border-light)"}`,
                  background: active ? "#fbf2e1" : "#ffffff",
                  color: active ? "#805a22" : "var(--ink-body)",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {a.label}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, flexWrap: "wrap", gap: 10 }}>
        <div style={{ fontSize: 14, color: "var(--ink-muted)" }}>
          Нийт <strong style={{ color: "var(--ink-dark)" }}>{filtered.length}</strong> бүтээгдэхүүн
        </div>
        {hasActive && (
          <button type="button" onClick={resetFilters} className="lo-btn lo-btn-ivory lo-btn-sm">
            <RotateCcw size={13} /> Шүүлтүүр цэвэрлэх
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="lo-card" style={{ textAlign: "center", padding: "54px 20px" }}>
          <h3 className="lo-serif" style={{ fontSize: 28, margin: "0 0 8px" }}>Тохирох гэрэл олдсонгүй</h3>
          <p style={{ color: "var(--ink-muted)", margin: "0 0 20px", fontSize: 14 }}>Шүүлтүүрээ өөрчилж дахин шалгана уу.</p>
          <button type="button" onClick={resetFilters} className="lo-btn lo-btn-amber">Бүх гэрэл үзэх</button>
        </div>
      ) : (
        <div className="lo-grid-4">
          {filtered.map((prod) => (
            <ProductCard key={prod.id} product={prod} surface="light" />
          ))}
        </div>
      )}
    </div>
  );
}
