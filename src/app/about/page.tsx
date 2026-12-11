import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Facebook, Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { CATALOG } from "@/lib/catalog";
import { STORE_CONFIG } from "@/lib/store-config";

export const metadata: Metadata = {
  title: "Бидний тухай | LONON LIGHT",
  description:
    "Lonon Light гэрэлтүүлгийн дэлгүүрийн тухай, албан ёсны хаяг (Шинэ зуун айл, 174-р хаалга) болон холбоо барих мэдээлэл.",
};

export default function AboutPage() {
  return (
    <>
      <section
        className="lo-section"
        style={{
          background: "var(--espresso)",
          color: "var(--ivory)",
          paddingTop: 64,
        }}
      >
        <div className="lo-container">
          <div className="lo-scene-grid" style={{ marginBottom: 0 }}>
            <div>
              <div className="lo-eyebrow">ABOUT LONON LIGHT</div>
              <h1 className="lo-section-title" style={{ color: "var(--ivory)" }}>
                {CATALOG.about.title || "Бидний тухай"}
              </h1>
              <p
                style={{
                  marginTop: 18,
                  fontSize: 15.5,
                  lineHeight: 1.8,
                  color: "var(--sand)",
                  whiteSpace: "pre-line",
                }}
              >
                {CATALOG.about.body ||
                  "Lonon Light нь интерьерийн гоёлын гэрэл (Light Lab), архитектурын гэрэлтүүлэг, нарны эрчим хүчээр ажилладаг гадна гэрэл болон унтраалга, розеткагийн цогц шийдлийг Монголын хэрэглэгчдэд хүргэдэг албан ёсны гэрлийн дэлгүүр юм."}
              </p>

              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 28 }}>
                <Link href="/products" className="lo-btn lo-btn-amber">
                  Бүтээгдэхүүн үзэх ({CATALOG.stats.totalProducts}) <ArrowRight size={15} />
                </Link>
                <Link href="/journal" className="lo-btn lo-btn-glass">
                  Гэрлийн гарын авлага
                </Link>
              </div>
            </div>

            <div
              style={{
                borderRadius: 26,
                overflow: "hidden",
                border: "1px solid var(--border-gold)",
                boxShadow: "var(--shadow-float)",
                aspectRatio: "16 / 10",
              }}
            >
              <img
                src="/images/scenes/hero-lonon.webp"
                alt="LONON LIGHT Showroom"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="lo-section" style={{ background: "var(--ivory)" }}>
        <div className="lo-container">
          <div className="lo-grid-3">
            <div className="lo-card">
              <MapPin size={22} color="var(--champagne)" />
              <h2 style={{ margin: "12px 0 8px", fontSize: 18, fontWeight: 800 }}>Шоурүүм хаяг</h2>
              <p style={{ margin: 0, fontSize: 14, color: "var(--ink-body)", lineHeight: 1.7 }}>
                {STORE_CONFIG.storeLocation.address}
              </p>
            </div>

            <div className="lo-card">
              <Phone size={22} color="var(--champagne)" />
              <h2 style={{ margin: "12px 0 8px", fontSize: 18, fontWeight: 800 }}>Холбоо барих</h2>
              <div style={{ display: "grid", gap: 8, fontSize: 14 }}>
                <a href={`tel:${STORE_CONFIG.phone}`} style={{ fontWeight: 700 }}>
                  Утас: {STORE_CONFIG.phone}
                </a>
                <a
                  href={`mailto:${STORE_CONFIG.email}`}
                  style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--ink-body)" }}
                >
                  <Mail size={15} /> {STORE_CONFIG.email}
                </a>
              </div>
            </div>

            <div className="lo-card">
              <h2 style={{ margin: "0 0 12px", fontSize: 18, fontWeight: 800 }}>Албан ёсны сувгууд</h2>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                <a
                  href={STORE_CONFIG.social.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lo-btn lo-btn-ivory lo-btn-sm"
                >
                  <Facebook size={14} /> Facebook
                </a>
                <a
                  href={STORE_CONFIG.social.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lo-btn lo-btn-ivory lo-btn-sm"
                >
                  <Instagram size={14} /> Instagram
                </a>
                <a
                  href={STORE_CONFIG.social.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lo-btn lo-btn-ivory lo-btn-sm"
                >
                  <Youtube size={14} /> YouTube
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
