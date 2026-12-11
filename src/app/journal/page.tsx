import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, ExternalLink, Play } from "lucide-react";
import { CATALOG, getFeaturedEducationalArticles } from "@/lib/catalog";
import { formatMnt } from "@/lib/store-config";

export const metadata: Metadata = {
  title: "Гэрлийн мэдлэг & Видео | LONON LIGHT",
  description:
    "CRI гэж юу вэ, гэрийн гэрэлтүүлэг, сургууль оффисын гэрэлтүүлэг, өнгөний температур болон Lonon Light-ийн бодит бүтээгдэхүүний видеонууд.",
};

export default function JournalPage() {
  const articles = getFeaturedEducationalArticles();
  const videos = CATALOG.videos;

  return (
    <section className="lo-section" style={{ paddingTop: 42 }}>
      <div className="lo-container">
        <div className="lo-section-head">
          <div>
            <div className="lo-eyebrow">
              <BookOpen size={13} color="var(--champagne)" />
              <span>UNDERSTANDING LIGHT · {articles.length} НИЙТЛЭЛ</span>
            </div>
            <h1 className="lo-section-title" style={{ color: "var(--ink-dark)" }}>
              Гэрлийн боловсрол ба гарын авлага
            </h1>
            <p className="lo-section-sub" style={{ color: "var(--ink-muted)" }}>
              Lononlight.mn-ийн албан ёсны гэрэлтүүлгийн зөвлөгөөнүүд болон бүтээгдэхүүний бодит видео танилцуулгууд.
            </p>
          </div>
          <Link href="/products" className="lo-btn lo-btn-dark lo-btn-sm">
            Бүтээгдэхүүн үзэх <ArrowRight size={14} />
          </Link>
        </div>

        {/* All Educational Articles */}
        <div style={{ display: "grid", gap: 22, marginBottom: 64 }}>
          {articles.map((art) => (
            <article key={art.id} id={`article-${art.id}`} className="lo-card lo-article-grid">
              <div
                style={{
                  borderRadius: 16,
                  overflow: "hidden",
                  background: "#17120f",
                  aspectRatio: "16 / 10",
                }}
              >
                <img
                  src={art.image || "/images/scenes/scene-architectural.webp"}
                  alt={art.title}
                  loading="lazy"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>

              <div>
                <div className="lo-eyebrow">LIGHTING ARTICLE · #{art.id}</div>
                <h2 className="lo-serif" style={{ margin: "6px 0 10px", fontSize: 30, lineHeight: 1.15 }}>
                  {art.title}
                </h2>
                <p
                  style={{
                    margin: 0,
                    fontSize: 14.5,
                    color: "var(--ink-body)",
                    lineHeight: 1.75,
                    whiteSpace: "pre-line",
                  }}
                >
                  {art.body || art.summary}
                </p>
              </div>
            </article>
          ))}
        </div>

        {/* Official Product Videos */}
        {videos.length > 0 && (
          <div id="videos">
            <div className="lo-section-head">
              <div>
                <div className="lo-eyebrow">OFFICIAL PRODUCT VIDEOS ({videos.length})</div>
                <h2 className="lo-section-title" style={{ color: "var(--ink-dark)" }}>
                  Бүтээгдэхүүний видео танилцуулгууд
                </h2>
              </div>
            </div>

            <div className="lo-grid-4">
              {videos.map((vid) => (
                <div key={vid.id} className="lo-card" style={{ padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                  <div style={{ position: "relative", aspectRatio: "4 / 5", background: "#17120f" }}>
                    <img
                      src={vid.thumbnail || "/images/scenes/scene-gallery.webp"}
                      alt={vid.name}
                      loading="lazy"
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                    <span
                      style={{
                        position: "absolute",
                        top: 12,
                        right: 12,
                        width: 36,
                        height: 36,
                        borderRadius: "50%",
                        background: "rgba(232,163,74,0.92)",
                        color: "var(--espresso-deep)",
                        display: "grid",
                        placeItems: "center",
                      }}
                    >
                      <Play size={15} fill="currentColor" />
                    </span>
                  </div>

                  <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
                    <div style={{ fontSize: 14.5, fontWeight: 700, lineHeight: 1.35 }}>{vid.name}</div>
                    {vid.price > 0 && (
                      <div style={{ fontSize: 14, fontWeight: 800, color: "#8b662b" }}>{formatMnt(vid.price)}</div>
                    )}
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: "auto", paddingTop: 6 }}>
                      {vid.productId && (
                        <Link href={`/products/${vid.productId}`} className="lo-btn lo-btn-dark lo-btn-sm">
                          Бүтээгдэхүүн
                        </Link>
                      )}
                      {vid.videoUrl && (
                        <a
                          href={vid.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="lo-btn lo-btn-ivory lo-btn-sm"
                        >
                          Видео <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
