import React from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, Sun } from "lucide-react";
import { CATEGORY_IDS } from "@/lib/catalog";
import { STORE_CONFIG } from "@/lib/store-config";

export function Footer() {
  return (
    <footer className="lo-footer">
      <div className="lo-container">
        <div className="lo-footer-grid">
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 11 }}>
              <span className="lo-brand-orb" style={{ width: 40, height: 40 }}>
                <Sun size={19} />
              </span>
              <div>
                <div className="lo-serif" style={{ fontSize: 28, fontWeight: 700, letterSpacing: "0.18em", color: "var(--ivory)", lineHeight: 1 }}>
                  {STORE_CONFIG.brandName}
                </div>
                <div style={{ fontSize: 9, letterSpacing: "0.26em", color: "var(--champagne)", marginTop: 3 }}>
                  THE IMMERSIVE WORLD OF LIGHT
                </div>
              </div>
            </div>

            <p className="lo-serif" style={{ fontSize: 22, fontStyle: "italic", color: "var(--champagne-light)", margin: "18px 0 10px", lineHeight: 1.25 }}>
              &ldquo;Гэрэл орон зайг өөрчилнө. Харин зөв гэрэл мэдрэмжийг бүтээнэ.&rdquo;
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 18 }}>
              <a href={STORE_CONFIG.social.facebook} target="_blank" rel="noopener noreferrer" className="lo-btn lo-btn-glass lo-btn-sm">
                Facebook
              </a>
              <a href={STORE_CONFIG.social.instagram} target="_blank" rel="noopener noreferrer" className="lo-btn lo-btn-glass lo-btn-sm">
                Instagram
              </a>
              <a href={STORE_CONFIG.social.youtube} target="_blank" rel="noopener noreferrer" className="lo-btn lo-btn-glass lo-btn-sm">
                YouTube
              </a>
            </div>
          </div>

          <div>
            <div className="lo-eyebrow" style={{ marginBottom: 16 }}>АНГИЛАЛ</div>
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 10 }}>
              <li><Link href={`/products?category=${CATEGORY_IDS.LIGHT_LAB}`} className="lo-footer-link">Light Lab — Гоёлын гэрэл</Link></li>
              <li><Link href={`/products?category=${CATEGORY_IDS.LONON_LIGHT}`} className="lo-footer-link">Lonon Light — Архитектурын гэрэл</Link></li>
              <li><Link href={`/products?category=${CATEGORY_IDS.MAGNETIC_TRACK}`} className="lo-footer-link">Соронзон замтай гэрэл</Link></li>
              <li><Link href={`/products?category=${CATEGORY_IDS.SOLAR_LIGHTS}`} className="lo-footer-link">Нарны гэрэл (Solar Lights)</Link></li>
              <li><Link href={`/products?category=${CATEGORY_IDS.SWITCHES_SOCKETS}`} className="lo-footer-link">Унтраалга, розетка</Link></li>
              <li><Link href="/products" className="lo-footer-link">Бүх бүтээгдэхүүн</Link></li>
            </ul>
          </div>

          <div>
            <div className="lo-eyebrow" style={{ marginBottom: 16 }}>ҮЙЛЧИЛГЭЭ &amp; МЭДЛЭГ</div>
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 10 }}>
              <li><Link href="/journal" className="lo-footer-link">Understanding Light (CRI, Температур)</Link></li>
              <li><Link href="/delivery" className="lo-footer-link">Хүргэлтийн А бүс (100,000₮+ Үнэгүй)</Link></li>
              <li><Link href="/delivery#return-policy" className="lo-footer-link">24 цагийн буцаах журам</Link></li>
              <li><Link href="/orders" className="lo-footer-link">Миний захиалгууд &amp; Баримт</Link></li>
              <li><Link href="/wishlist" className="lo-footer-link">Хадгалсан гэрлүүд</Link></li>
              <li><Link href="/about" className="lo-footer-link">Бидний тухай · Шоурүүм</Link></li>
            </ul>
          </div>

          <div>
            <div className="lo-eyebrow" style={{ marginBottom: 16 }}>ШОУРҮҮМ &amp; ХОЛБОО БАРИХ</div>
            <div style={{ display: "grid", gap: 12, fontSize: 13.5 }}>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <MapPin size={16} color="var(--amber)" style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{STORE_CONFIG.storeLocation.address}</span>
              </div>
              <a href={`tel:${STORE_CONFIG.phone}`} style={{ display: "flex", gap: 10, alignItems: "center", color: "var(--ivory)", fontWeight: 700 }}>
                <Phone size={15} color="var(--amber)" /> {STORE_CONFIG.phone}
              </a>
              <a href={`mailto:${STORE_CONFIG.email}`} style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <Mail size={15} color="var(--amber)" /> {STORE_CONFIG.email}
              </a>
              <div style={{ marginTop: 4, padding: "12px 14px", borderRadius: 14, background: "rgba(255,255,255,0.05)", border: "1px solid var(--border-dark)", fontSize: 12.5 }}>
                <strong style={{ color: "var(--champagne-light)", display: "block", marginBottom: 2 }}>
                  Хүргэлт ба Буцаалт
                </strong>
                100,000₮-с дээш хотын А бүсэд үнэгүй (8,000₮). Онлайн захиалга 24 цагийн дотор буцаах боломжтой.
              </div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 52, paddingTop: 22, borderTop: "1px solid var(--border-dark)", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12, fontSize: 12.5 }}>
          <div>© {new Date().getFullYear()} Lonon Light Mongolia · Нарны Гэрэлт Орд. Бүх эрх хуулиар хамгаалагдсан.</div>
          <div className="lo-serif" style={{ fontSize: 17, fontStyle: "italic", color: "var(--champagne-light)" }}>
            Enter the World of Light.
          </div>
        </div>
      </div>
    </footer>
  );
}
