"use client";

import React from "react";
import Link from "next/link";
import { Eye, Heart, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/types";
import { formatMnt } from "@/lib/store-config";
import { useStore } from "@/lib/store-context";

interface ProductCardProps {
  product: Product;
  surface?: "light" | "dark";
}

export function ProductCard({ product, surface = "light" }: ProductCardProps) {
  const { addToCart, toggleWishlist, isWishlisted, openQuickView } = useStore();
  const isDark = surface === "dark";
  const wishlisted = isWishlisted(product.id);
  const hoverImage = product.images.length > 1 ? product.images[1] : null;
  const firstAvail = product.variants.find((v) => v.inStock);

  return (
    <article className="lo-product-card" data-surface={surface}>
      <div className="lo-product-media">
        <Link
          href={`/products/${product.id}`}
          style={{ display: "block", width: "100%", height: "100%", position: "relative" }}
        >
          <img
            src={product.thumbnail}
            alt={product.name}
            loading="lazy"
            className={`lo-product-img ${hoverImage ? "lo-product-img-has-hover" : ""}`}
          />
          {hoverImage && (
            <img
              src={hoverImage}
              alt={`${product.name} — нэмэлт зураг`}
              loading="lazy"
              className="lo-product-img-hover"
            />
          )}
        </Link>

        <div style={{ position: "absolute", top: 10, left: 10, display: "flex", flexDirection: "column", gap: 5, zIndex: 3 }}>
          {product.discountPercent > 0 && (
            <span className="lo-pill" style={{ background: "var(--amber)", color: "var(--espresso-deep)" }}>
              -{product.discountPercent}%
            </span>
          )}
          {!product.inStock && (
            <span className="lo-pill" style={{ background: "rgba(23,18,15,0.82)", color: "#ffffff" }}>
              ДУУССАН
            </span>
          )}
        </div>

        <div style={{ position: "absolute", top: 10, right: 10, display: "flex", flexDirection: "column", gap: 6, zIndex: 3 }}>
          <button
            type="button"
            aria-label={wishlisted ? "Хадгалснаас хасах" : "Хадгалах"}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleWishlist(product.id, product.name);
            }}
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              border: "1px solid rgba(23,18,15,0.12)",
              background: wishlisted ? "var(--amber)" : "rgba(255,255,255,0.92)",
              color: wishlisted ? "var(--espresso-deep)" : "var(--ink-dark)",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
            }}
          >
            <Heart size={13} fill={wishlisted ? "currentColor" : "none"} />
          </button>

          <button
            type="button"
            aria-label="Шуурхай харах"
            title="Шуурхай харах"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              openQuickView(product);
            }}
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              border: "1px solid rgba(23,18,15,0.12)",
              background: "rgba(255,255,255,0.92)",
              color: "var(--ink-dark)",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
            }}
          >
            <Eye size={13} />
          </button>
        </div>
      </div>

      <div className="lo-card-body">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 8,
            fontSize: 10.5,
            fontWeight: 700,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: isDark ? "var(--champagne)" : "#9a7132",
          }}
        >
          <span>{product.brandName}</span>
          <span
            style={{
              textTransform: "none",
              letterSpacing: 0,
              fontSize: 10.5,
              color: product.inStock ? (isDark ? "#a7f3d0" : "#15803d") : isDark ? "#fca5a5" : "#b91c1c",
            }}
          >
            {product.inStock ? "Бэлэн" : "Дууссан"}
          </span>
        </div>

        <Link
          href={`/products/${product.id}`}
          style={{
            fontSize: 14.5,
            fontWeight: 600,
            lineHeight: 1.35,
            color: isDark ? "var(--ivory)" : "var(--ink-dark)",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            minHeight: "2.7em",
          }}
        >
          {product.name}
        </Link>

        <div
          style={{
            marginTop: "auto",
            paddingTop: 12,
            borderTop: isDark ? "1px solid var(--border-dark)" : "1px solid var(--border-light)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 8,
          }}
        >
          <div style={{ fontVariantNumeric: "tabular-nums", minWidth: 0 }}>
            <div style={{ fontSize: 15.5, fontWeight: 800, color: isDark ? "var(--champagne-light)" : "var(--ink-dark)", lineHeight: 1.1 }}>
              {formatMnt(product.price)}
            </div>
            {product.compareAtPrice && (
              <div style={{ fontSize: 11.5, color: isDark ? "rgba(216,200,179,0.55)" : "var(--ink-muted)", textDecoration: "line-through", marginTop: 2 }}>
                {formatMnt(product.compareAtPrice)}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={!product.inStock}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (product.inStock) addToCart(product, 1, firstAvail);
            }}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              padding: "7px 11px",
              borderRadius: 999,
              border: "none",
              background: product.inStock
                ? isDark
                  ? "var(--champagne)"
                  : "var(--espresso)"
                : "rgba(118,103,93,0.28)",
              color: product.inStock
                ? isDark
                  ? "var(--espresso-deep)"
                  : "var(--ivory)"
                : "#ffffff",
              fontSize: 11.5,
              fontWeight: 700,
              cursor: product.inStock ? "pointer" : "not-allowed",
              whiteSpace: "nowrap",
            }}
          >
            <ShoppingBag size={12} />
            <span>{product.inStock ? "Сагслах" : "Дууссан"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
