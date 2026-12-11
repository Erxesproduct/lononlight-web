import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Facebook,
  Instagram,
  MapPin,
  Phone,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Truck,
  Youtube,
} from "lucide-react";
import {
  CATALOG,
  CATEGORY_IDS,
  getFeaturedEducationalArticles,
  getProductsByCategory,
} from "@/lib/catalog";
import { STORE_CONFIG, formatMnt } from "@/lib/store-config";
import type { Product } from "@/lib/types";
import { LightJourney } from "@/components/LightJourney";
import { LightPlayground } from "@/components/LightPlayground";
import { ProductCard } from "@/components/ProductCard";

function pickUniqueInStock(
  candidates: Product[],
  usedIds: Set<number>,
  limit: number,
  keywordPriority: string[] = []
): Product[] {
  const inStock = candidates.filter((p) => p.inStock && !usedIds.has(p.id));
  const prioritized: Product[] = [];

  for (const kw of keywordPriority) {
    const low = kw.toLowerCase();
    const match = inStock.find(
      (p) =>
        !prioritized.some((x) => x.id === p.id) &&
        `${p.name} ${p.description}`.toLowerCase().includes(low)
    );
    if (match) prioritized.push(match);
  }

  for (const p of inStock) {
    if (prioritized.length >= limit) break;
    if (!prioritized.some((x) => x.id === p.id)) {
      prioritized.push(p);
    }
  }

  const picked = prioritized.slice(0, limit);
  picked.forEach((p) => usedIds.add(p.id));
  return picked;
}

const DUST_MOTES = [
  { left: "14%", top: "28%", delay: "0s", dur: "11s" },
  { left: "27%", top: "62%", delay: "1.8s", dur: "14s" },
  { left: "44%", top: "24%", delay: "3.1s", dur: "12s" },
  { left: "58%", top: "48%", delay: "0.7s", dur: "15s" },
  { left: "71%", top: "32%", delay: "2.4s", dur: "10.5s" },
  { left: "82%", top: "58%", delay: "4.2s", dur: "13.5s" },
  { left: "63%", top: "74%", delay: "1.2s", dur: "12.5s" },
  { left: "36%", top: "78%", delay: "3.7s", dur: "14.5s" },
];

export default function HomePage() {
  const usedIds = new Set<number>();

  const decorativeAll = getProductsByCategory(CATEGORY_IDS.LIGHT_LAB);
  const architecturalAll = getProductsByCategory(CATEGORY_IDS.LONON_LIGHT);
  const solarAll = getProductsByCategory(CATEGORY_IDS.SOLAR_LIGHTS);
  const switchesAll = getProductsByCategory(CATEGORY_IDS.SWITCHES_SOCKETS);

  const sceneDecorative = pickUniqueInStock(decorativeAll, usedIds, 4, [
    "arch",
    "mushroom",
    "akari",
    "donut",
    "macaron",
    "wabi",
    "sunset",
  ]);
  const sceneArchitectural = pickUniqueInStock(architecturalAll, usedIds, 4, [
    "зам",
    "нүдэн",
    "туузан",
    "панель",
    "оффис",
  ]);
  const sceneSolar = pickUniqueInStock(solarAll, usedIds, 4, [
    "террасс",
    "хана",
    "прожектор",
    "чимэглэл",
  ]);
  const sceneSwitches = pickUniqueInStock(switchesAll, usedIds, 4, [
    "унтраалга",
    "разетка",
    "usb",
  ]);

  const featuredExhibition = pickUniqueInStock(
    [
      ...CATALOG.products.filter((p) => p.isBestseller),
      ...CATALOG.products.filter((p) => p.discountPercent > 0),
      ...CATALOG.products,
    ],
    usedIds,
    8
  );

  const collectionTiles = [
    {
      title: "Гоёлын гэрэл",
      en: "Light Lab · Decorative",
      href: `/products?category=${CATEGORY_IDS.LIGHT_LAB}`,
      count: decorativeAll.length,
      thumb: sceneDecorative[0]?.thumbnail || "/images/scenes/scene-akari.webp",
    },
    {
      title: "Соронзон замтай",
      en: "Magnetic Track",
      href: `/products?category=${CATEGORY_IDS.MAGNETIC_TRACK}`,
      count: getProductsByCategory(CATEGORY_IDS.MAGNETIC_TRACK).length,
      thumb:
        getProductsByCategory(CATEGORY_IDS.MAGNETIC_TRACK)[0]?.thumbnail ||
        "/images/scenes/scene-architectural.webp",
    },
    {
      title: "Нүдэн & Далд гэрэл",
      en: "Anti-Glare & Downlight",
      href: `/products?category=${CATEGORY_IDS.ANTI_GLARE_SPOT}`,
      count:
        getProductsByCategory(CATEGORY_IDS.ANTI_GLARE_SPOT).length +
        getProductsByCategory(CATEGORY_IDS.DOWN_LIGHT).length,
      thumb:
        getProductsByCategory(CATEGORY_IDS.ANTI_GLARE_SPOT)[0]?.thumbnail ||
        getProductsByCategory(CATEGORY_IDS.DOWN_LIGHT)[0]?.thumbnail ||
        "/images/scenes/scene-architectural.webp",
    },
    {
      title: "LED тууз & Тааз",
      en: "LED Strip & Ceiling",
      href: `/products?category=${CATEGORY_IDS.LED_STRIP}`,
      count:
        getProductsByCategory(CATEGORY_IDS.LED_STRIP).length +
        getProductsByCategory(CATEGORY_IDS.CEILING_LIGHT).length,
      thumb:
        getProductsByCategory(CATEGORY_IDS.LED_STRIP)[0]?.thumbnail ||
        getProductsByCategory(CATEGORY_IDS.CEILING_LIGHT)[0]?.thumbnail ||
        "/images/scenes/scene-architectural.webp",
    },
    {
      title: "Нарны гэрэл",
      en: "Solar & Outdoor",
      href: `/products?category=${CATEGORY_IDS.SOLAR_LIGHTS}`,
      count: solarAll.length,
      thumb: sceneSolar[0]?.thumbnail || "/images/scenes/scene-beams.webp",
    },
    {
      title: "Унтраалга, розетка",
      en: "Switches & Sockets",
      href: `/products?category=${CATEGORY_IDS.SWITCHES_SOCKETS}`,
      count: switchesAll.length,
      thumb: sceneSwitches[0]?.thumbnail || "/images/scenes/scene-gallery.webp",
    },
  ];

  const featuredArticles = getFeaturedEducationalArticles().slice(0, 4);
  const featuredVideos = CATALOG.videos.slice(0, 4);

  return (
    <>
      {/* 1. FULL-SCREEN CINEMATIC HERO — ENTER THE WORLD OF LIGHT */}
      <section className="lo-hero">
        <div className="lo-hero-bg">
          <img
            src="/images/scenes/hero-lonon.webp"
            alt="LONON LIGHT Architectural Lighting Gallery Showroom"
            fetchPriority="high"
          />
        </div>
        <div className="lo-hero-scrim" />

        {/* Subtle Illuminated Dust Motes */}
        <div className="lo-dust-layer" aria-hidden="true">
          {DUST_MOTES.map((mote, i) => (
            <span
              key={i}
              className="lo-dust"
              style={{
                left: mote.left,
                top: mote.top,
                animationDelay: mote.delay,
                animationDuration: mote.dur,
              }}
            />
          ))}
        </div>

        <div className="lo-container" style={{ position: "relative", zIndex: 3 }}>
          <div className="lo-hero-content">
            <div className="lo-eyebrow">
              <Sparkles size={13} color="var(--amber)" />
              <span>LONON LIGHT GALLERY · ULAANBAATAR</span>
            </div>

            <h1 className="lo-hero-h1">
              ENTER THE
              <br />
              <em>WORLD OF LIGHT.</em>
            </h1>

            <p
              style={{
                margin: "20px 0 0",
                fontSize: 16,
                lineHeight: 1.7,
                color: "rgba(244, 239, 230, 0.88)",
                maxWidth: 460,
              }}
            >
              {STORE_CONFIG.heroSublineMn}
            </p>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 30 }}>
              <a href="#light-journey" className="lo-btn lo-btn-amber">
                ГЭРЛИЙН ЕРТӨНЦӨӨР АЯЛАХ <ArrowRight size={15} />
              </a>
              <Link href="/products" className="lo-btn lo-btn-glass">
                БҮХ БҮТЭЭГДЭХҮҮН ({CATALOG.stats.totalProducts})
              </Link>
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 24,
                marginTop: 36,
                paddingTop: 22,
                borderTop: "1px solid rgba(216, 200, 179, 0.18)",
                fontSize: 12,
                color: "var(--sand)",
              }}
            >
              <div>
                <div className="lo-serif" style={{ fontSize: 24, fontWeight: 700, color: "var(--ivory)" }}>
                  {CATALOG.stats.totalProducts}
                </div>
                <div>Албан ёсны загвар</div>
              </div>
              <div>
                <div className="lo-serif" style={{ fontSize: 24, fontWeight: 700, color: "var(--ivory)" }}>
                  {CATALOG.stats.inStockProducts}
                </div>
                <div>Бэлэн нөөцтэй</div>
              </div>
              <div>
                <div className="lo-serif" style={{ fontSize: 24, fontWeight: 700, color: "var(--champagne-light)" }}>
                  100,000₮+
                </div>
                <div>Хүргэлт үнэгүй</div>
              </div>
            </div>
          </div>
        </div>

        <a href="#light-journey" className="lo-scroll-cue" aria-label="Доош гүйлгэх">
          <span>SCROLL TO ILLUMINATE</span>
          <span className="lo-scroll-line" />
        </a>
      </section>

      {/* 2 & 3. SIGNATURE SCROLL STORYTELLING — LIGHTS COME ALIVE */}
      <LightJourney
        decorative={sceneDecorative}
        architectural={sceneArchitectural}
        solar={sceneSolar}
        switches={sceneSwitches}
        counts={{
          decorative: decorativeAll.length,
          architectural: architecturalAll.length,
          solar: solarAll.length,
          switches: switchesAll.length,
        }}
      />

      {/* 4. INTERACTIVE LIGHT PLAYGROUND — FIND YOUR LIGHT */}
      <LightPlayground />

      {/* 5. WARM IVORY PRODUCT DISCOVERY & COLLECTIONS */}
      <section className="lo-section" style={{ background: "var(--ivory)" }}>
        <div className="lo-container">
          <div className="lo-section-head">
            <div>
              <div className="lo-eyebrow">CURATED LIGHTING COLLECTIONS</div>
              <h2 className="lo-section-title" style={{ color: "var(--ink-dark)" }}>
                Орон зай бүрт зориулсан гэрэлтүүлэг.
              </h2>
              <p className="lo-section-sub" style={{ color: "var(--ink-muted)" }}>
                Гоёлын дизайнер ширээний гэрлээс эхлээд соронзон замтай архитектурын систем, нарны гадна гэрэл болон
                Lonon унтраалга, розетка хүртэл бүгд нэг дор.
              </p>
            </div>
            <Link href="/products" className="lo-link-more">
              Бүх {CATALOG.stats.totalProducts} бүтээгдэхүүн <ArrowRight size={15} />
            </Link>
          </div>

          <div className="lo-grid-3" style={{ marginBottom: 56 }}>
            {collectionTiles.map((tile) => (
              <Link
                key={tile.title}
                href={tile.href}
                className="lo-card"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  padding: 16,
                  transition: "transform 0.24s ease, border-color 0.24s ease",
                }}
              >
                <div
                  style={{
                    width: 82,
                    height: 82,
                    borderRadius: 14,
                    background: "#faf6ef",
                    border: "1px solid var(--border-light)",
                    padding: 8,
                    flexShrink: 0,
                    overflow: "hidden",
                  }}
                >
                  <img
                    src={tile.thumb}
                    alt={tile.title}
                    loading="lazy"
                    style={{ width: "100%", height: "100%", objectFit: "contain" }}
                  />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      fontSize: 10.5,
                      fontWeight: 700,
                      letterSpacing: "0.14em",
                      textTransform: "uppercase",
                      color: "var(--champagne)",
                    }}
                  >
                    {tile.en}
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 800, color: "var(--ink-dark)", marginTop: 3 }}>
                    {tile.title}
                  </div>
                  <div style={{ fontSize: 12.5, color: "var(--ink-muted)", marginTop: 3 }}>
                    {tile.count} загвар →
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Deduplicated Featured Exhibition Grid */}
          <div className="lo-section-head">
            <div>
              <div className="lo-eyebrow">EXHIBITION SELECTION</div>
              <h2 className="lo-section-title" style={{ color: "var(--ink-dark)" }}>
                Онцлох болон эрэлттэй гэрлүүд
              </h2>
            </div>
            <Link href="/products?inStock=1" className="lo-btn lo-btn-dark lo-btn-sm">
              Бэлэн байгаа ({CATALOG.stats.inStockProducts}) <ArrowRight size={14} />
            </Link>
          </div>

          <div className="lo-grid-4">
            {featuredExhibition.map((prod) => (
              <ProductCard key={prod.id} product={prod} surface="light" />
            ))}
          </div>
        </div>
      </section>

      {/* 6. EDITORIAL — UNDERSTANDING LIGHT */}
      <section
        className="lo-section"
        style={{
          background: "var(--espresso)",
          color: "var(--ivory)",
          borderTop: "1px solid var(--border-dark)",
        }}
      >
        <div className="lo-container">
          <div className="lo-section-head">
            <div>
              <div className="lo-eyebrow">
                <BookOpen size={13} color="var(--amber)" />
                <span>LIGHTING EDUCATION &amp; JOURNAL</span>
              </div>
              <h2 className="lo-section-title" style={{ color: "var(--ivory)" }}>
                UNDERSTANDING LIGHT.
              </h2>
              <p className="lo-section-sub" style={{ color: "var(--sand)" }}>
                CRI индекс гэж юу вэ? Гэр, сургууль, оффисын орон зайд гэрлийн өнгөний температур болон тусгалыг хэрхэн
                зөв сонгох вэ? Lonon Light-ийн бодит гарын авлагууд.
              </p>
            </div>
            <Link href="/journal" className="lo-btn lo-btn-glass lo-btn-sm">
              Бүх {CATALOG.stats.totalArticles} нийтлэл унших <ArrowRight size={14} />
            </Link>
          </div>

          <div className="lo-grid-4">
            {featuredArticles.map((art) => (
              <Link
                key={art.id}
                href={`/journal#article-${art.id}`}
                className="lo-card-dark"
                style={{
                  padding: 0,
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div style={{ aspectRatio: "16 / 10", background: "#0e0b09", overflow: "hidden" }}>
                  <img
                    src={art.image || "/images/scenes/scene-architectural.webp"}
                    alt={art.title}
                    loading="lazy"
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </div>
                <div style={{ padding: 18, display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
                  <span style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.14em", color: "var(--champagne)" }}>
                    LIGHTING GUIDE
                  </span>
                  <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 700, color: "var(--ivory)", lineHeight: 1.38 }}>
                    {art.title}
                  </h3>
                  <p style={{ margin: 0, fontSize: 13, color: "var(--sand)", lineHeight: 1.6, flex: 1 }}>
                    {art.summary.slice(0, 110)}
                    {art.summary.length > 110 ? "…" : ""}
                  </p>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "var(--amber)", marginTop: 4 }}>
                    Дэлгэрэнгүй унших →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FROM OUR LIGHTING WORLD — OFFICIAL VIDEOS & SOCIAL CHANNELS */}
      <section className="lo-section" style={{ background: "var(--ivory-light)" }}>
        <div className="lo-container">
          <div className="lo-section-head">
            <div>
              <div className="lo-eyebrow">SOCIAL &amp; SHOWROOM REELS</div>
              <h2 className="lo-section-title" style={{ color: "var(--ink-dark)" }}>
                FROM OUR LIGHTING WORLD.
              </h2>
              <p className="lo-section-sub" style={{ color: "var(--ink-muted)" }}>
                Lonon Light-ийн бодит бүтээгдэхүүний видео танилцуулгууд болон Facebook, Instagram, YouTube албан ёсны
                сувгуудаар бидэнтэй нэгдээрэй.
              </p>
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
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
                <Instagram size={14} /> @lononbrand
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

          <div className="lo-grid-4">
            {featuredVideos.map((vid) => {
              const targetHref = vid.productId ? `/products/${vid.productId}` : vid.videoUrl || "/journal#videos";
              const isExternal = !vid.productId && Boolean(vid.videoUrl);
              return (
                <Link
                  key={vid.id}
                  href={targetHref}
                  target={isExternal ? "_blank" : undefined}
                  rel={isExternal ? "noopener noreferrer" : undefined}
                  className="lo-card"
                  style={{ padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}
                >
                  <div
                    style={{
                      position: "relative",
                      aspectRatio: "4 / 5",
                      background: "#17120f",
                      overflow: "hidden",
                    }}
                  >
                    <img
                      src={vid.thumbnail || "/images/scenes/scene-gallery.webp"}
                      alt={vid.name}
                      loading="lazy"
                      style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.9 }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        inset: 0,
                        background: "linear-gradient(to top, rgba(14,11,9,0.82) 0%, transparent 55%)",
                      }}
                    />
                    <span
                      style={{
                        position: "absolute",
                        top: 14,
                        right: 14,
                        width: 40,
                        height: 40,
                        borderRadius: "50%",
                        background: "rgba(232,163,74,0.92)",
                        color: "var(--espresso-deep)",
                        display: "grid",
                        placeItems: "center",
                        boxShadow: "0 10px 24px rgba(0,0,0,0.35)",
                      }}
                    >
                      <Play size={16} fill="currentColor" />
                    </span>
                    <div style={{ position: "absolute", left: 16, right: 16, bottom: 16, color: "var(--ivory)" }}>
                      <div style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.35 }}>{vid.name}</div>
                      {vid.price > 0 && (
                        <div style={{ fontSize: 13, fontWeight: 700, color: "var(--champagne-light)", marginTop: 4 }}>
                          {formatMnt(vid.price)}
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. VERIFIED SHOWROOM & DELIVERY PROMISE STRIP */}
      <section className="lo-section-tight" style={{ background: "var(--ivory)", borderTop: "1px solid var(--border-light)" }}>
        <div className="lo-container">
          <div className="lo-grid-4">
            <div className="lo-card" style={{ padding: 20 }}>
              <MapPin size={20} color="var(--champagne)" />
              <div style={{ fontSize: 14.5, fontWeight: 800, marginTop: 10 }}>Шоурүүм хаяг</div>
              <div style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 5, lineHeight: 1.55 }}>
                {STORE_CONFIG.storeLocation.address}
              </div>
            </div>

            <div className="lo-card" style={{ padding: 20 }}>
              <Truck size={20} color="var(--champagne)" />
              <div style={{ fontSize: 14.5, fontWeight: 800, marginTop: 10 }}>100,000₮+ Үнэгүй хүргэлт</div>
              <div style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 5, lineHeight: 1.55 }}>
                УБ хотын А бүсэд хүргэлт 8,000₮ · 100,000₮-с дээш үнэгүй хүргэнэ.
              </div>
            </div>

            <div className="lo-card" style={{ padding: 20 }}>
              <RotateCcw size={20} color="var(--champagne)" />
              <div style={{ fontSize: 14.5, fontWeight: 800, marginTop: 10 }}>24 цагийн буцаалт</div>
              <div style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 5, lineHeight: 1.55 }}>
                {STORE_CONFIG.returnPolicyNote}
              </div>
            </div>

            <div className="lo-card" style={{ padding: 20 }}>
              <ShieldCheck size={20} color="var(--champagne)" />
              <div style={{ fontSize: 14.5, fontWeight: 800, marginTop: 10 }}>Шууд холбогдох</div>
              <div style={{ fontSize: 13, color: "var(--ink-muted)", marginTop: 5, lineHeight: 1.55 }}>
                <a href={`tel:${STORE_CONFIG.phone}`} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 700, color: "var(--ink-dark)" }}>
                  <Phone size={13} /> {STORE_CONFIG.phone}
                </a>
                <br />
                {STORE_CONFIG.email}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
