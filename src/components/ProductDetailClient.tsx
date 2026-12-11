"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Heart,
  Info,
  Minus,
  PlayCircle,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
  ZoomIn,
} from "lucide-react";
import type { Product, ProductVariant } from "@/lib/types";
import { formatMnt, STORE_CONFIG } from "@/lib/store-config";
import { useStore } from "@/lib/store-context";
import { ProductCard } from "./ProductCard";

interface ProductDetailClientProps {
  product: Product;
  related: Product[];
}

export function ProductDetailClient({ product, related }: ProductDetailClientProps) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const images = product.images.length > 0 ? product.images : [product.thumbnail];
  const [activeIdx, setActiveIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const firstAvail = useMemo(
    () => product.variants.find((v) => v.inStock && v.stock > 0) || null,
    [product.variants]
  );
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(firstAvail);
  const [quantity, setQuantity] = useState(1);

  const activePrice = selectedVariant ? selectedVariant.price : product.price;
  const maxStock = selectedVariant ? Math.max(1, selectedVariant.stock) : Math.max(1, product.stock);
  const wishlisted = isWishlisted(product.id);

  return (
    <section className="lo-section-tight">
      <div className="lo-container">
        <nav aria-label="Зам" style={{ display: "flex", flexWrap: "wrap", gap: 8, fontSize: 12.5, color: "var(--ink-muted)", marginBottom: 24 }}>
          <Link href="/">Нүүр</Link>
          <span>/</span>
          <Link href="/products">Бүтээгдэхүүн</Link>
          <span>/</span>
          <span style={{ color: "var(--ink-dark)", fontWeight: 700 }}>{product.name}</span>
        </nav>

        <div className="lo-pdp-grid">
          {/* Gallery */}
          <div>
            <div
              onClick={() => setZoomOpen(true)}
              style={{
                position: "relative",
                aspectRatio: "1 / 1",
                borderRadius: 24,
                background: "#ffffff",
                border: "1px solid var(--border-gold)",
                padding: 24,
                display: "grid",
                placeItems: "center",
                cursor: "zoom-in",
                overflow: "hidden",
              }}
            >
              <img src={images[activeIdx] || product.thumbnail} alt={product.name} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
              <span className="lo-pill" style={{ position: "absolute", bottom: 14, right: 14, background: "rgba(23,18,15,0.82)", color: "var(--ivory)" }}>
                <ZoomIn size={13} /> Томруулах
              </span>
              {product.discountPercent > 0 && (
                <span className="lo-pill" style={{ position: "absolute", top: 14, left: 14, background: "var(--amber)", color: "var(--espresso-deep)", padding: "6px 12px" }}>
                  -{product.discountPercent}%
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(74px, 1fr))", gap: 10, marginTop: 12 }}>
                {images.map((img, idx) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    style={{
                      aspectRatio: "1 / 1",
                      borderRadius: 12,
                      padding: 6,
                      background: "#ffffff",
                      border: `2px solid ${idx === activeIdx ? "var(--champagne)" : "var(--border-light)"}`,
                      cursor: "pointer",
                    }}
                  >
                    <img src={img} alt={`${product.name} ${idx + 1}`} style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 8 }}>
                <span className="lo-pill" style={{ background: "#f3e6cf", color: "#805a22" }}>{product.brandName}</span>
                <span style={{ fontSize: 12, color: "var(--ink-muted)", fontWeight: 600 }}>Код: {product.sku}</span>
                <span className="lo-pill" style={{ background: product.inStock ? "#dcfce7" : "#fee2e2", color: product.inStock ? "#15803d" : "#b91c1c" }}>
                  {product.inStock ? "Бэлэн" : "Дууссан"}
                </span>
              </div>

              <h1 className="lo-serif" style={{ margin: 0, fontSize: "clamp(28px, 3.6vw, 42px)", lineHeight: 1.1 }}>
                {product.name}
              </h1>

              <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginTop: 14, fontVariantNumeric: "tabular-nums" }}>
                <strong style={{ fontSize: 30, fontWeight: 800, color: "#9c6d27" }}>{formatMnt(activePrice)}</strong>
                {product.compareAtPrice && (
                  <span style={{ fontSize: 17, color: "var(--ink-muted)", textDecoration: "line-through" }}>
                    {formatMnt(product.compareAtPrice)}
                  </span>
                )}
              </div>
            </div>

            {product.variants.length > 0 && (
              <div className="lo-card" style={{ padding: 16 }}>
                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>
                  {product.variants[0].optionTitle || "Сонголт"}:
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {product.variants.map((v) => {
                    const active = selectedVariant?.id === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        disabled={!v.inStock}
                        onClick={() => {
                          setSelectedVariant(v);
                          setQuantity((q) => Math.min(q, Math.max(1, v.stock)));
                        }}
                        style={{
                          padding: "9px 14px",
                          borderRadius: 11,
                          border: active ? "2px solid var(--champagne)" : "1.5px solid var(--border-light)",
                          background: active ? "#fbf2e1" : "#ffffff",
                          color: v.inStock ? "var(--ink-dark)" : "var(--ink-muted)",
                          textDecoration: v.inStock ? "none" : "line-through",
                          fontSize: 13,
                          fontWeight: 700,
                          cursor: v.inStock ? "pointer" : "not-allowed",
                        }}
                      >
                        {v.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "8px 14px", borderRadius: 999, background: "#ffffff", border: "1.5px solid var(--border-light)" }}>
                <button type="button" aria-label="Хасах" onClick={() => setQuantity((q) => Math.max(1, q - 1))} style={{ border: "none", background: "transparent", cursor: "pointer", padding: 4 }}>
                  <Minus size={15} />
                </button>
                <span style={{ fontSize: 15, fontWeight: 800, minWidth: 22, textAlign: "center" }}>{quantity}</span>
                <button type="button" aria-label="Нэмэх" onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))} style={{ border: "none", background: "transparent", cursor: "pointer", padding: 4 }}>
                  <Plus size={15} />
                </button>
              </div>

              <button
                type="button"
                disabled={!product.inStock}
                onClick={() => addToCart(product, quantity, selectedVariant || undefined)}
                className="lo-btn lo-btn-amber"
                style={{ flex: 1, minWidth: 200, padding: "14px 24px", fontSize: 14, opacity: product.inStock ? 1 : 0.5 }}
              >
                <ShoppingBag size={17} />
                {product.inStock ? `Сагсанд нэмэх · ${formatMnt(activePrice * quantity)}` : "Одоогоор дууссан"}
              </button>

              <button type="button" aria-label="Хадгалах" onClick={() => toggleWishlist(product.id, product.name)} className="lo-icon-btn lo-icon-btn-light" style={{ width: 46, height: 46 }}>
                <Heart size={18} fill={wishlisted ? "#b6873d" : "none"} color={wishlisted ? "#b6873d" : undefined} />
              </button>
            </div>

            {product.videoUrl && (
              <a href={product.videoUrl} target="_blank" rel="noopener noreferrer" className="lo-btn lo-btn-ivory" style={{ alignSelf: "flex-start" }}>
                <PlayCircle size={17} color="#b6873d" /> Бүтээгдэхүүний видео үзэх
              </a>
            )}

            {product.description && (
              <div className="lo-card" style={{ padding: 18 }}>
                <div className="lo-eyebrow" style={{ marginBottom: 8 }}>ДЭЛГЭРЭНГҮЙ МЭДЭЭЛЭЛ</div>
                <p style={{ margin: 0, fontSize: 14, color: "var(--ink-body)", whiteSpace: "pre-line" }}>{product.description}</p>
              </div>
            )}

            <div style={{ display: "grid", gap: 10 }}>
              <div className="lo-card" style={{ padding: 15, display: "flex", gap: 12, alignItems: "flex-start" }}>
                <Truck size={18} color="#a47936" style={{ flexShrink: 0, marginTop: 2 }} />
                <div style={{ fontSize: 13 }}>
                  <strong style={{ display: "block", marginBottom: 2 }}>Хүргэлтийн А бүс (100,000₮+ ҮНЭГҮЙ)</strong>
                  100,000₮-с доош 8,000₮ · Шинэ зуун айл, 174-р хаалга дэлгүүрээс үнэгүй авах боломжтой.
                </div>
              </div>
              <div className="lo-card" style={{ padding: 15, display: "flex", gap: 12, alignItems: "flex-start" }}>
                <ShieldCheck size={18} color="#15803d" style={{ flexShrink: 0, marginTop: 2 }} />
                <div style={{ fontSize: 13 }}>
                  <strong style={{ display: "block", marginBottom: 2 }}>Буцаах ба Төлбөрийн нөхцөл</strong>
                  {STORE_CONFIG.returnPolicyNote} {STORE_CONFIG.paymentPolicyNote}
                </div>
              </div>
              <div style={{ padding: 13, borderRadius: 14, background: "#ffffff", border: "1px dashed var(--border-gold)", display: "flex", gap: 10, fontSize: 12.5, color: "var(--ink-muted)" }}>
                <Info size={16} color="#a47936" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>Онлайн QPay төлбөр erxes админ тохиргооны дараа идэвхжинэ. Лавлах утас: <strong>{STORE_CONFIG.phone}</strong>.</span>
              </div>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <div style={{ marginTop: 72 }}>
            <div className="lo-section-head">
              <div>
                <div className="lo-eyebrow">RELATED LIGHTING</div>
                <h2 className="lo-section-title">Төстэй гэрлүүд</h2>
              </div>
              <Link href="/products" className="lo-link-more">Бүгдийг үзэх →</Link>
            </div>
            <div className="lo-grid-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} surface="light" />
              ))}
            </div>
          </div>
        )}
      </div>

      {zoomOpen && (
        <div
          style={{ position: "fixed", inset: 0, zIndex: 130, background: "rgba(14,11,9,0.88)", backdropFilter: "blur(8px)", display: "grid", placeItems: "center", padding: 24 }}
          onClick={() => setZoomOpen(false)}
        >
          <div
            style={{ position: "relative", maxWidth: 860, width: "100%", maxHeight: "88vh", background: "#ffffff", borderRadius: 24, padding: 24, display: "grid", placeItems: "center" }}
            onClick={(e) => e.stopPropagation()}
          >
            <button type="button" className="lo-icon-btn lo-icon-btn-light" aria-label="Хаах" onClick={() => setZoomOpen(false)} style={{ position: "absolute", top: 14, right: 14 }}>
              <X size={18} />
            </button>
            <img src={images[activeIdx] || product.thumbnail} alt={product.name} style={{ maxHeight: "76vh", width: "auto", objectFit: "contain" }} />
          </div>
        </div>
      )}
    </section>
  );
}
