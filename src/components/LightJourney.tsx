"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sun } from "lucide-react";
import type { Product } from "@/lib/types";
import { CATEGORY_IDS } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";

interface SceneDef {
  id: string;
  number: string;
  eyebrow: string;
  kelvin: string;
  headline: string;
  subtitle: string;
  image: string;
  beamColor: string;
  bgTint: string;
  ctaLabel: string;
  href: string;
  products: Product[];
}

interface LightJourneyProps {
  decorative: Product[];
  architectural: Product[];
  solar: Product[];
  switches: Product[];
  counts: {
    decorative: number;
    architectural: number;
    solar: number;
    switches: number;
  };
}

export function LightJourney({
  decorative,
  architectural,
  solar,
  switches,
  counts,
}: LightJourneyProps) {
  const scenes: SceneDef[] = [
    {
      id: "scene-decorative",
      number: "SCENE 01",
      eyebrow: "DECORATIVE LIGHTS · LIGHT LAB",
      kelvin: "2700K · WARM AMBER",
      headline: "LIGHT THAT CREATES A FEELING.",
      subtitle:
        "Уран баримал мэт хэлбэртэй Arch, Mushroom, Donut, Akari, Wabi-Sabi болон Sunset чимэглэлийн гэрлүүд таны зочны өрөөнд дулаан уур амьсгал бүтээнэ.",
      image: "/images/scenes/scene-akari.webp",
      beamColor: "radial-gradient(ellipse at top, rgba(232, 163, 74, 0.34) 0%, transparent 72%)",
      bgTint: "#18130f",
      ctaLabel: `Гоёлын гэрэл үзэх (${counts.decorative})`,
      href: `/products?category=${CATEGORY_IDS.LIGHT_LAB}`,
      products: decorative,
    },
    {
      id: "scene-architectural",
      number: "SCENE 02",
      eyebrow: "ARCHITECTURAL LIGHTING · LONON LIGHT",
      kelvin: "3500K–4000K · ARCHITECTURAL",
      headline: "DESIGNED TO ILLUMINATE.",
      subtitle:
        "Соронзон замтай гэрэл, гялбааны хамгаалалттай нүдэн гэрэл, LED туузан гэрэл, таазны панель болон оффисын гэрэлтүүлэг орон зайн архитектурыг тодруулна.",
      image: "/images/scenes/scene-architectural.webp",
      beamColor: "radial-gradient(ellipse at top, rgba(244, 239, 230, 0.22) 0%, transparent 72%)",
      bgTint: "#1c1815",
      ctaLabel: `Архитектурын гэрэл үзэх (${counts.architectural})`,
      href: `/products?category=${CATEGORY_IDS.LONON_LIGHT}`,
      products: architectural,
    },
    {
      id: "scene-solar",
      number: "SCENE 03",
      eyebrow: "OUTDOOR & SOLAR LIGHTING",
      kelvin: "NIGHT SOLAR GLOW",
      headline: "LIGHT BEYOND THE WALLS.",
      subtitle:
        "Нарны эрчим хүчээр ажилладаг хашаа, террасс, цэцэрлэгийн чимэглэл, шонгийн гэрэл болон хүчирхэг гадна прожекторууд харанхуйг зөөлөн гэрэлтүүлнэ.",
      image: "/images/scenes/scene-beams.webp",
      beamColor: "radial-gradient(ellipse at top, rgba(164, 198, 224, 0.24) 0%, transparent 72%)",
      bgTint: "#121519",
      ctaLabel: `Нарны гэрэл үзэх (${counts.solar})`,
      href: `/products?category=${CATEGORY_IDS.SOLAR_LIGHTS}`,
      products: solar,
    },
    {
      id: "scene-switches",
      number: "SCENE 04",
      eyebrow: "SWITCHES & SOCKETS · LONON",
      kelvin: "PRECISION DETAIL",
      headline: "EVERY DETAIL MATTERS.",
      subtitle:
        "Орчин үеийн интерьерт төгс зохицох Lonon унтраалга, USB оролттой розетка болон цахилгаан тоноглол — гэрлийг удирдах хүрэлт бүр тансаг.",
      image: "/images/scenes/scene-gallery.webp",
      beamColor: "radial-gradient(ellipse at top, rgba(201, 166, 107, 0.28) 0%, transparent 72%)",
      bgTint: "#17120f",
      ctaLabel: `Унтраалга, розетка үзэх (${counts.switches})`,
      href: `/products?category=${CATEGORY_IDS.SWITCHES_SOCKETS}`,
      products: switches,
    },
  ];

  const [litScenes, setLitScenes] = useState<Record<string, boolean>>({ "scene-decorative": true });
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const id = entry.target.getAttribute("data-scene-id");
          const idx = Number(entry.target.getAttribute("data-scene-idx") || 0);
          if (entry.isIntersecting && id) {
            setLitScenes((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
            setActiveSceneIdx(idx);
          }
        });
      },
      { threshold: 0.22 }
    );

    refs.current.forEach((el) => {
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const illuminationPercent = Math.round(((activeSceneIdx + 1) / scenes.length) * 100);

  return (
    <div id="light-journey" className="lo-journey-wrap">
      {/* Sticky Illumination Progress Indicator */}
      <div
        style={{
          position: "sticky",
          top: 66,
          zIndex: 30,
          background: "rgba(18, 14, 11, 0.86)",
          backdropFilter: "blur(14px)",
          borderBottom: "1px solid var(--border-dark)",
          padding: "10px 0",
        }}
      >
        <div
          className="lo-container"
          style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 14, flexWrap: "wrap" }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 12 }}>
            <Sun size={15} color="var(--amber)" />
            <span style={{ fontWeight: 700, letterSpacing: "0.14em", color: "var(--champagne-light)" }}>
              {scenes[activeSceneIdx].number} / 04
            </span>
            <span style={{ color: "var(--sand)" }}>· {scenes[activeSceneIdx].kelvin}</span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {scenes.map((sc, i) => (
              <a
                key={sc.id}
                href={`#${sc.id}`}
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  padding: "4px 10px",
                  borderRadius: 999,
                  background: i === activeSceneIdx ? "rgba(232,163,74,0.22)" : "transparent",
                  color: i === activeSceneIdx ? "var(--champagne-light)" : "rgba(216,200,179,0.6)",
                  border: `1px solid ${i === activeSceneIdx ? "var(--border-gold)" : "transparent"}`,
                }}
              >
                0{i + 1}
              </a>
            ))}
            <div style={{ width: 64, height: 4, borderRadius: 999, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
              <div
                style={{
                  width: `${illuminationPercent}%`,
                  height: "100%",
                  background: "linear-gradient(90deg, var(--champagne), var(--amber))",
                  transition: "width 0.45s ease",
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Four Illuminated Scenes */}
      {scenes.map((scene, idx) => {
        const isLit = Boolean(litScenes[scene.id]);
        const reverse = idx % 2 === 1;
        return (
          <section
            key={scene.id}
            id={scene.id}
            ref={(el) => {
              refs.current[idx] = el;
            }}
            data-scene-id={scene.id}
            data-scene-idx={idx}
            data-lit={isLit ? "true" : "false"}
            className="lo-scene"
            style={{ background: scene.bgTint }}
          >
            <div className="lo-scene-beam" style={{ background: scene.beamColor }} />

            <div className="lo-container" style={{ position: "relative", zIndex: 2 }}>
              <div
                className="lo-scene-grid"
                style={{ direction: reverse ? "rtl" : "ltr" }}
              >
                <div className="lo-scene-frame" style={{ direction: "ltr" }}>
                  <img
                    src={scene.image}
                    alt={scene.headline}
                    loading="lazy"
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                  <span
                    className="lo-pill"
                    style={{
                      position: "absolute",
                      bottom: 16,
                      left: 16,
                      background: "rgba(14,11,9,0.78)",
                      color: "var(--champagne-light)",
                      border: "1px solid var(--border-gold)",
                      backdropFilter: "blur(8px)",
                    }}
                  >
                    {scene.number} · {scene.kelvin}
                  </span>
                </div>

                <div style={{ direction: "ltr" }}>
                  <div className="lo-eyebrow">{scene.eyebrow}</div>
                  <h2 className="lo-section-title" style={{ color: "var(--ivory)" }}>
                    {scene.headline}
                  </h2>
                  <p className="lo-section-sub" style={{ color: "var(--sand)" }}>
                    {scene.subtitle}
                  </p>
                  <div style={{ marginTop: 26 }}>
                    <Link href={scene.href} className="lo-btn lo-btn-amber">
                      {scene.ctaLabel} <ArrowRight size={15} />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Real Catalog Products Illuminated in this Scene */}
              <div className="lo-grid-4">
                {scene.products.map((prod) => (
                  <ProductCard key={prod.id} product={prod} surface="dark" />
                ))}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
