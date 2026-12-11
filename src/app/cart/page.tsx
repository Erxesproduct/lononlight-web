"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck } from "lucide-react";
import { useStore } from "@/lib/store-context";
import { STORE_CONFIG, calculateDeliveryFee, formatMnt } from "@/lib/store-config";

export default function CartPage() {
  const { cart, cartCount, cartSubtotal, updateCartQty, removeFromCart, clearCart } = useStore();
  const estimatedFee = calculateDeliveryFee("ub-zone-a", cartSubtotal);
  const remainingForFree = Math.max(0, STORE_CONFIG.freeDeliveryThreshold - cartSubtotal);

  return (
    <section className="lo-section" style={{ paddingTop: 42 }}>
      <div className="lo-container">
        <div className="lo-section-head" style={{ marginBottom: 26 }}>
          <div>
            <div className="lo-eyebrow">SHOPPING BAG</div>
            <h1 className="lo-section-title" style={{ color: "var(--ink-dark)" }}>
              Таны сагс ({cartCount})
            </h1>
          </div>
          {cart.length > 0 && (
            <button type="button" onClick={clearCart} className="lo-btn lo-btn-ivory lo-btn-sm">
              Сагс хоослох
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="lo-card" style={{ textAlign: "center", padding: "64px 24px" }}>
            <ShoppingBag size={42} color="var(--champagne)" style={{ margin: "0 auto 14px" }} />
            <h2 className="lo-serif" style={{ margin: 0, fontSize: 30 }}>
              Таны сагс одоогоор хоосон байна
            </h2>
            <p style={{ color: "var(--ink-muted)", fontSize: 14, marginTop: 8 }}>
              Гоёлын гэрэл, архитектурын гэрэлтүүлэг болон нарны гэрлүүдээс сонгон сагсандаа нэмээрэй.
            </p>
            <div style={{ marginTop: 22 }}>
              <Link href="/products" className="lo-btn lo-btn-dark">
                Бүтээгдэхүүн үзэх <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        ) : (
          <div className="lo-checkout-grid">
            <div style={{ display: "grid", gap: 14 }}>
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.variantId || "base"}`}
                  className="lo-card"
                  style={{
                    padding: 18,
                    display: "grid",
                    gridTemplateColumns: "96px minmax(0, 1fr) auto",
                    gap: 18,
                    alignItems: "center",
                  }}
                >
                  <Link
                    href={`/products/${item.productId}`}
                    style={{
                      width: 96,
                      height: 96,
                      borderRadius: 14,
                      background: "#faf6ef",
                      border: "1px solid var(--border-light)",
                      padding: 8,
                    }}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      style={{ width: "100%", height: "100%", objectFit: "contain" }}
                    />
                  </Link>

                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: "var(--champagne)", letterSpacing: "0.08em" }}>
                      {item.brandName} · SKU {item.sku}
                    </div>
                    <Link
                      href={`/products/${item.productId}`}
                      style={{ display: "block", fontSize: 16, fontWeight: 700, marginTop: 3 }}
                    >
                      {item.name}
                    </Link>
                    {item.variantName && (
                      <div style={{ fontSize: 12.5, color: "var(--ink-muted)", marginTop: 2 }}>
                        Сонголт: {item.variantName}
                      </div>
                    )}
                    <div style={{ fontSize: 15, fontWeight: 800, marginTop: 8 }}>
                      {formatMnt(item.price)}
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10 }}>
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 10,
                        border: "1px solid var(--border-light)",
                        borderRadius: 999,
                        padding: "5px 10px",
                        background: "var(--ivory-light)",
                      }}
                    >
                      <button
                        type="button"
                        aria-label="Тоо багасгах"
                        onClick={() => updateCartQty(item.productId, item.quantity - 1, item.variantId)}
                        style={{ border: "none", background: "transparent", cursor: "pointer", display: "grid", placeItems: "center" }}
                      >
                        <Minus size={14} />
                      </button>
                      <span style={{ fontSize: 14, fontWeight: 800, minWidth: 20, textAlign: "center" }}>
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Тоо нэмэх"
                        onClick={() => updateCartQty(item.productId, item.quantity + 1, item.variantId)}
                        style={{ border: "none", background: "transparent", cursor: "pointer", display: "grid", placeItems: "center" }}
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId, item.variantId)}
                      style={{
                        border: "none",
                        background: "transparent",
                        color: "var(--ink-muted)",
                        fontSize: 12,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        cursor: "pointer",
                      }}
                    >
                      <Trash2 size={14} /> Устгах
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="lo-card" style={{ position: "sticky", top: 96 }}>
              <h2 className="lo-serif" style={{ margin: "0 0 14px", fontSize: 28 }}>
                Захиалгын тооцоо
              </h2>

              <div
                style={{
                  padding: "11px 14px",
                  borderRadius: 12,
                  background: remainingForFree === 0 ? "rgba(22,163,74,0.09)" : "var(--ivory)",
                  color: remainingForFree === 0 ? "#166534" : "var(--ink-body)",
                  fontSize: 12.5,
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 16,
                }}
              >
                <Truck size={16} />
                {remainingForFree === 0
                  ? "УБ хотын А бүсэд ҮНЭГҮЙ хүргэлтийн болзол хангалаа."
                  : `Үнэгүй хүргэлт хүртэл ${formatMnt(remainingForFree)} дутуу байна.`}
              </div>

              <div style={{ display: "grid", gap: 10, fontSize: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--ink-muted)" }}>Барааны дүн</span>
                  <strong>{formatMnt(cartSubtotal)}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--ink-muted)" }}>Хүргэлт (УБ А бүс)</span>
                  <strong>{estimatedFee === 0 ? "Үнэгүй" : formatMnt(estimatedFee)}</strong>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    paddingTop: 12,
                    borderTop: "1px solid var(--border-light)",
                    fontSize: 18,
                    fontWeight: 800,
                  }}
                >
                  <span>Нийт</span>
                  <span>{formatMnt(cartSubtotal + estimatedFee)}</span>
                </div>
              </div>

              <Link href="/checkout" className="lo-btn lo-btn-amber" style={{ width: "100%", marginTop: 18 }}>
                Захиалга баталгаажуулах <ArrowRight size={15} />
              </Link>
              <Link href="/products" className="lo-btn lo-btn-ivory" style={{ width: "100%", marginTop: 10 }}>
                Үргэлжлүүлэн үзэх
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
