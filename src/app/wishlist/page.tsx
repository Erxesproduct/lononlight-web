"use client";

import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { CATALOG } from "@/lib/catalog";
import { useStore } from "@/lib/store-context";
import { ProductCard } from "@/components/ProductCard";

export default function WishlistPage() {
  const { wishlist } = useStore();
  const savedProducts = CATALOG.products.filter((p) => wishlist.includes(p.id));

  return (
    <section className="lo-section" style={{ paddingTop: 42 }}>
      <div className="lo-container">
        <div className="lo-section-head" style={{ marginBottom: 28 }}>
          <div>
            <div className="lo-eyebrow">SAVED LIGHTING</div>
            <h1 className="lo-section-title" style={{ color: "var(--ink-dark)" }}>
              Хадгалсан гэрлүүд ({savedProducts.length})
            </h1>
          </div>
          <Link href="/products" className="lo-link-more">
            Бүх бүтээгдэхүүн үзэх <ArrowRight size={15} />
          </Link>
        </div>

        {savedProducts.length === 0 ? (
          <div className="lo-card" style={{ textAlign: "center", padding: "64px 24px" }}>
            <Heart size={42} color="var(--champagne)" style={{ margin: "0 auto 14px" }} />
            <h2 className="lo-serif" style={{ margin: 0, fontSize: 30 }}>
              Хадгалсан бүтээгдэхүүн алга байна
            </h2>
            <p style={{ color: "var(--ink-muted)", fontSize: 14, marginTop: 8 }}>
              Таалагдсан гэрлүүдийнхээ зүрхэн дээр дарж дараа харьцуулан үзэхээр хадгалаарай.
            </p>
            <div style={{ marginTop: 22 }}>
              <Link href="/products" className="lo-btn lo-btn-dark">
                Бүтээгдэхүүн судлах <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        ) : (
          <div className="lo-grid-4">
            {savedProducts.map((prod) => (
              <ProductCard key={prod.id} product={prod} surface="light" />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
