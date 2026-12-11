"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Flame, Lamp, Moon, Sparkles, Sun } from "lucide-react";
import { CATALOG } from "@/lib/catalog";
import { ProductCard } from "./ProductCard";

const ATMOSPHERES = [
  {
    key: "warm-cozy",
    label: "Warm & Cozy",
    mn: "Дулаан, тав тухтай",
    kelvin: "2700K — 3000K",
    icon: Flame,
    desc: "Амрах, унших болон зочны өрөөнд зөөлөн алтан туяа түгээх ширээний болон гоёлын гэрлүүд.",
    bg: "radial-gradient(ellipse 70% 55% at 50% 0%, rgba(232, 163, 74, 0.26), transparent 65%), #1b140f",
    surface: "dark" as const,
    textColor: "#f4efe6",
    subColor: "#d8c8b3",
  },
  {
    key: "minimal-modern",
    label: "Minimal & Modern",
    mn: "Минимал, орчин үеийн",
    kelvin: "3500K — 4000K",
    icon: Lamp,
    desc: "Соронзон замтай гэрэл, далд туузан гэрэл, цэвэрхэн нүдэн гэрлийн архитектурын шийдлүүд.",
    bg: "radial-gradient(ellipse 65% 50% at 50% 0%, rgba(201, 166, 107, 0.16), transparent 62%), #f4efe6",
    surface: "light" as const,
    textColor: "#1d1714",
    subColor: "#6e5f55",
  },
  {
    key: "artistic-sculptural",
    label: "Artistic & Sculptural",
    mn: "Урлаг ба хэлбэр",
    kelvin: "2700K Gallery Glow",
    icon: Sparkles,
    desc: "Light Lab-ийн өвөрмөц хэлбэр дүрстэй Arch, Macaron, Candle болон гоёлын дизайнер гэрлүүд.",
    bg: "radial-gradient(ellipse 65% 55% at 80% 10%, rgba(201, 166, 107, 0.28), transparent 62%), #151110",
    surface: "dark" as const,
    textColor: "#f4efe6",
    subColor: "#d8c8b3",
  },
  {
    key: "bright-functional",
    label: "Bright & Functional",
    mn: "Тод, ажил хэрэгч",
    kelvin: "4000K — 6000K",
    icon: Sun,
    desc: "Сургууль, оффис, ажлын өрөө болон гал тогоонд нүд ядраахгүй жигд тод гэрэлтүүлэг.",
    bg: "radial-gradient(ellipse 70% 55% at 50% 0%, rgba(255, 255, 255, 0.9), transparent 65%), #f7f4ee",
    surface: "light" as const,
    textColor: "#1d1714",
    subColor: "#5c5047",
  },
  {
    key: "outdoor-garden",
    label: "Outdoor & Garden",
    mn: "Гадна ба цэцэрлэг",
    kelvin: "Solar Twilight",
    icon: Moon,
    desc: "Нарны эрчим хүчээр өөрөө цэнэглэгддэг террасс, хана, зам болон хашааны гадна гэрлүүд.",
    bg: "radial-gradient(ellipse 65% 55% at 30% 0%, rgba(140, 180, 215, 0.22), transparent 65%), #11151b",
    surface: "dark" as const,
    textColor: "#f4efe6",
    subColor: "#cbd5e1",
  },
];

export function LightPlayground() {
  const [activeKey, setActiveKey] = useState(ATMOSPHERES[0].key);
  const current = ATMOSPHERES.find((a) => a.key === activeKey) || ATMOSPHERES[0];

  const matching = useMemo(
    () => CATALOG.products.filter((p) => p.inStock && p.atmospheres.includes(activeKey)),
    [activeKey]
  );

  return (
    <section
      id="find-your-light"
      className="lo-section"
      style={{
        background: current.bg,
        color: current.textColor,
        transition: "background 0.6s ease, color 0.4s ease",
      }}
    >
      <div className="lo-container">
        <div className="lo-section-head">
          <div>
            <div className="lo-eyebrow">INTERACTIVE LIGHT PLAYGROUND · {current.kelvin}</div>
            <h2 className="lo-section-title" style={{ color: current.textColor }}>
              FIND YOUR LIGHT.
            </h2>
            <p className="lo-section-sub" style={{ color: current.subColor }}>
              {current.desc}
            </p>
          </div>
          <Link
            href={`/products?atmosphere=${encodeURIComponent(activeKey)}`}
            className={current.surface === "dark" ? "lo-btn lo-btn-amber" : "lo-btn lo-btn-dark"}
          >
            Тохирох {matching.length} гэрэл үзэх <ArrowRight size={15} />
          </Link>
        </div>

        {/* Atmosphere Switcher Studio Controls */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 32 }}>
          {ATMOSPHERES.map((atm) => {
            const Icon = atm.icon;
            const active = atm.key === activeKey;
            return (
              <button
                key={atm.key}
                type="button"
                onClick={() => setActiveKey(atm.key)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 9,
                  padding: "11px 18px",
                  borderRadius: 999,
                  border: `1.5px solid ${
                    active
                      ? "var(--amber)"
                      : current.surface === "dark"
                        ? "var(--border-dark)"
                        : "var(--border-light)"
                  }`,
                  background: active
                    ? "var(--amber)"
                    : current.surface === "dark"
                      ? "rgba(255,255,255,0.06)"
                      : "rgba(255,255,255,0.85)",
                  color: active ? "var(--espresso-deep)" : current.textColor,
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                  transition: "all 0.22s ease",
                }}
              >
                <Icon size={15} />
                <span>{atm.label}</span>
                <span style={{ fontSize: 11, opacity: 0.78 }}>· {atm.mn}</span>
              </button>
            );
          })}
        </div>

        <div className="lo-grid-4">
          {matching.slice(0, 4).map((prod) => (
            <ProductCard key={prod.id} product={prod} surface={current.surface} />
          ))}
        </div>
      </div>
    </section>
  );
}
