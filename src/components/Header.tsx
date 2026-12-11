"use client";

import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  ChevronDown,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  Sun,
  User,
  X,
} from "lucide-react";
import { CATALOG, CATEGORY_IDS } from "@/lib/catalog";
import { STORE_CONFIG } from "@/lib/store-config";
import { useStore } from "@/lib/store-context";

interface NavItem {
  label: string;
  href: string;
  hasMega?: boolean;
  match?: {
    path?: string;
    category?: string;
  };
}

const DESKTOP_NAV: NavItem[] = [
  { label: "Нүүр", href: "/", match: { path: "/" } },
  { label: "Бүтээгдэхүүн", href: "/products", hasMega: true, match: { path: "/products" } },
  { label: "Гоёлын гэрэл", href: `/products?category=${CATEGORY_IDS.LIGHT_LAB}`, match: { category: String(CATEGORY_IDS.LIGHT_LAB) } },
  { label: "Архитектурын гэрэл", href: `/products?category=${CATEGORY_IDS.LONON_LIGHT}`, match: { category: String(CATEGORY_IDS.LONON_LIGHT) } },
  { label: "Нарны гэрэл", href: `/products?category=${CATEGORY_IDS.SOLAR_LIGHTS}`, match: { category: String(CATEGORY_IDS.SOLAR_LIGHTS) } },
  { label: "Унтраалга, розетка", href: `/products?category=${CATEGORY_IDS.SWITCHES_SOCKETS}`, match: { category: String(CATEGORY_IDS.SWITCHES_SOCKETS) } },
  { label: "Бидний тухай", href: "/about", match: { path: "/about" } },
];

function isNavActive(
  item: NavItem,
  pathname: string,
  searchParams: ReturnType<typeof useSearchParams>
): boolean {
  if (!item.match) return false;
  if (item.match.path === "/") return pathname === "/";
  if (item.match.path === "/about") return pathname === "/about";
  if (item.match.path === "/products") {
    return pathname === "/products" && !searchParams.get("category");
  }
  if (pathname !== "/products") return false;
  if (item.match.category) return searchParams.get("category") === item.match.category;
  return false;
}

function DesktopNavLinks({
  megaOpen,
  onTriggerEnter,
  onTriggerToggle,
  onCloseImmediate,
}: {
  megaOpen: boolean;
  onTriggerEnter: () => void;
  onTriggerToggle: () => void;
  onCloseImmediate: () => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <nav className="lo-nav" aria-label="Үндсэн цэс">
      {DESKTOP_NAV.map((item) => {
        const active = isNavActive(item, pathname, searchParams);
        if (item.hasMega) {
          return (
            <div key={item.label} className="lo-nav-item" onMouseEnter={onTriggerEnter}>
              <button
                type="button"
                aria-expanded={megaOpen}
                aria-haspopup="menu"
                className="lo-nav-link"
                data-active={megaOpen || active ? "true" : "false"}
                onClick={onTriggerToggle}
                style={{ border: "none", background: "transparent", cursor: "pointer" }}
              >
                <span>{item.label}</span>
                <ChevronDown
                  size={12}
                  style={{
                    transform: megaOpen ? "rotate(180deg)" : "none",
                    transition: "transform 0.22s ease",
                  }}
                />
              </button>
            </div>
          );
        }
        return (
          <Link
            key={item.label}
            href={item.href}
            className="lo-nav-link"
            data-active={active ? "true" : "false"}
            onClick={onCloseImmediate}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Header() {
  const { cartCount, wishlist, orders, openCart, openSearch } = useStore();
  const [megaOpen, setMegaOpen] = useState(false);
  const [megaPinned, setMegaPinned] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const shellRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 36);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openMegaHover = useCallback(() => {
    clearCloseTimer();
    setMegaOpen(true);
  }, [clearCloseTimer]);

  const scheduleCloseHover = useCallback(() => {
    if (megaPinned) return;
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setMegaOpen(false);
    }, 280);
  }, [clearCloseTimer, megaPinned]);

  const closeImmediate = useCallback(() => {
    clearCloseTimer();
    setMegaOpen(false);
    setMegaPinned(false);
  }, [clearCloseTimer]);

  const toggleMegaClick = useCallback(() => {
    clearCloseTimer();
    setMegaOpen((prev) => {
      if (prev && megaPinned) {
        setMegaPinned(false);
        return false;
      }
      setMegaPinned(true);
      return true;
    });
  }, [clearCloseTimer, megaPinned]);

  useEffect(() => {
    if (!megaOpen) return;
    function handleOutside(e: MouseEvent) {
      if (shellRef.current && !shellRef.current.contains(e.target as Node)) {
        closeImmediate();
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") closeImmediate();
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [megaOpen, closeImmediate]);

  useEffect(() => () => clearCloseTimer(), [clearCloseTimer]);

  return (
    <>
      <header className="lo-header-wrap">
        <div
          ref={shellRef}
          className="lo-header-shell"
          data-scrolled={scrolled ? "true" : "false"}
          onMouseEnter={clearCloseTimer}
          onMouseLeave={scheduleCloseHover}
        >
          {/* Left: Mobile Trigger + LONON Emblem */}
          <div className="lo-header-left">
            <button
              type="button"
              className="lo-icon-btn lo-mobile-trigger"
              aria-label="Цэс нээх"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={17} />
            </button>

            <Link href="/" className="lo-brand" onClick={closeImmediate}>
              <span className="lo-brand-orb" aria-hidden="true">
                <Sun size={16} strokeWidth={2.1} />
              </span>
              <span style={{ display: "flex", flexDirection: "column" }}>
                <span className="lo-brand-title">{STORE_CONFIG.brandName}</span>
                <span className="lo-brand-sub">{STORE_CONFIG.brandSubtitle}</span>
              </span>
            </Link>
          </div>

          {/* Center: Navigation */}
          <Suspense
            fallback={
              <nav className="lo-nav" aria-label="Үндсэн цэс">
                {DESKTOP_NAV.map((item) => (
                  <Link key={item.label} href={item.href} className="lo-nav-link">
                    {item.label}
                  </Link>
                ))}
              </nav>
            }
          >
            <DesktopNavLinks
              megaOpen={megaOpen}
              onTriggerEnter={openMegaHover}
              onTriggerToggle={toggleMegaClick}
              onCloseImmediate={closeImmediate}
            />
          </Suspense>

          {/* Right: Actions */}
          <div className="lo-nav-actions">
            <button
              type="button"
              className="lo-icon-btn"
              aria-label="Хайлт"
              onClick={() => {
                closeImmediate();
                openSearch();
              }}
            >
              <Search size={16} />
            </button>

            <Link href="/wishlist" className="lo-icon-btn" aria-label="Хадгалсан" onClick={closeImmediate}>
              <Heart size={16} />
              {wishlist.length > 0 && <span className="lo-badge-count">{wishlist.length}</span>}
            </Link>

            <Link href="/orders" className="lo-icon-btn" aria-label="Захиалгууд" onClick={closeImmediate}>
              <User size={16} />
              {orders.length > 0 && (
                <span className="lo-badge-count" style={{ background: "var(--ivory)", color: "var(--espresso)" }}>
                  {orders.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              className="lo-icon-btn"
              aria-label="Сагс"
              onClick={() => {
                closeImmediate();
                openCart();
              }}
              style={{
                background: cartCount > 0 ? "var(--amber)" : undefined,
                color: cartCount > 0 ? "var(--espresso-deep)" : undefined,
                borderColor: cartCount > 0 ? "var(--amber)" : undefined,
              }}
            >
              <ShoppingBag size={16} />
              {cartCount > 0 && <span className="lo-badge-count">{cartCount}</span>}
            </button>
          </div>

          {/* Zero-Gap Hover Bridge Mega Menu */}
          {megaOpen && (
            <div
              className="lo-mega-bridge"
              onMouseEnter={clearCloseTimer}
              onMouseLeave={scheduleCloseHover}
            >
              <div className="lo-mega-panel">
                <div>
                  <div className="lo-eyebrow" style={{ marginBottom: 12 }}>
                    4 ГЭРЛИЙН ЕРТӨНЦ
                  </div>
                  <div style={{ display: "grid", gap: 8 }}>
                    {[
                      {
                        title: "Light Lab — Гоёлын гэрэл",
                        sub: `${CATALOG.stats.lightLabCount} загвар · Arch, Mushroom, Akari, Sunset`,
                        href: `/products?category=${CATEGORY_IDS.LIGHT_LAB}`,
                        img: "/images/scenes/scene-akari.webp",
                      },
                      {
                        title: "Lonon Light — Архитектурын гэрэл",
                        sub: `${CATALOG.stats.lononLightCount} загвар · Соронзон зам, нүдэн, LED`,
                        href: `/products?category=${CATEGORY_IDS.LONON_LIGHT}`,
                        img: "/images/scenes/scene-architectural.webp",
                      },
                      {
                        title: "Solar Lights — Нарны гэрэл",
                        sub: `${CATALOG.stats.solarCount} загвар · Террасс, хана, прожектор`,
                        href: `/products?category=${CATEGORY_IDS.SOLAR_LIGHTS}`,
                        img: "/images/scenes/scene-beams.webp",
                      },
                      {
                        title: "Унтраалга, розетка",
                        sub: `${CATALOG.stats.switchesCount} загвар · Орчин үеийн деталь`,
                        href: `/products?category=${CATEGORY_IDS.SWITCHES_SOCKETS}`,
                        img: "/images/scenes/scene-gallery.webp",
                      },
                    ].map((world) => (
                      <Link
                        key={world.title}
                        href={world.href}
                        onClick={closeImmediate}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          padding: "8px 10px",
                          borderRadius: 14,
                          background: "rgba(255,255,255,0.05)",
                          border: "1px solid var(--border-dark)",
                        }}
                      >
                        <img
                          src={world.img}
                          alt={world.title}
                          style={{ width: 46, height: 38, objectFit: "cover", borderRadius: 9, flexShrink: 0 }}
                        />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 13, fontWeight: 700, color: "#ffffff" }}>{world.title}</div>
                          <div style={{ fontSize: 11, color: "var(--sand)" }}>{world.sub}</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="lo-eyebrow" style={{ marginBottom: 12 }}>
                    ДЭД АНГИЛАЛ
                  </div>
                  <div style={{ display: "grid", gap: 5 }}>
                    {[
                      { label: "Соронзон замтай гэрэл", href: `/products?category=${CATEGORY_IDS.MAGNETIC_TRACK}` },
                      { label: "Гялбааны хамгаалалттай нүдэн гэрэл", href: `/products?category=${CATEGORY_IDS.ANTI_GLARE_SPOT}` },
                      { label: "Down light & Cob light", href: `/products?category=${CATEGORY_IDS.DOWN_LIGHT}` },
                      { label: "Туузан гэрэл (LED Strip)", href: `/products?category=${CATEGORY_IDS.LED_STRIP}` },
                      { label: "Оффис & Сургуулийн гэрэл", href: `/products?category=${CATEGORY_IDS.OFFICE_LIGHT}` },
                      { label: "Нарны террасс & хананы гэрэл", href: `/products?category=${CATEGORY_IDS.SOLAR_WALL}` },
                      { label: "Бүх 178 бүтээгдэхүүн →", href: "/products" },
                    ].map((link) => (
                      <Link
                        key={link.label}
                        href={link.href}
                        onClick={closeImmediate}
                        style={{ padding: "7px 10px", borderRadius: 10, fontSize: 13, color: "var(--sand)" }}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </div>

                <div
                  style={{
                    position: "relative",
                    borderRadius: 20,
                    overflow: "hidden",
                    border: "1px solid var(--border-gold)",
                    minHeight: 245,
                  }}
                >
                  <img
                    src="/images/scenes/hero-lonon.webp"
                    alt="Lonon Light Exhibition"
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background: "linear-gradient(to top, rgba(14,11,9,0.88) 0%, rgba(14,11,9,0.12) 65%)",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "flex-end",
                      padding: 18,
                    }}
                  >
                    <span style={{ fontSize: 10, letterSpacing: "0.2em", color: "var(--champagne)", fontWeight: 700 }}>
                      FIND YOUR LIGHT
                    </span>
                    <div className="lo-serif" style={{ fontSize: 25, lineHeight: 1.1, margin: "4px 0 12px" }}>
                      Орон зайдаа тохирох гэрлээ сонгох
                    </div>
                    <Link
                      href="/#find-your-light"
                      onClick={closeImmediate}
                      className="lo-btn lo-btn-amber lo-btn-sm"
                      style={{ alignSelf: "flex-start" }}
                    >
                      Уур амьсгалаар сонгох
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            background: "rgba(14, 11, 9, 0.7)",
            backdropFilter: "blur(8px)",
            display: "flex",
          }}
          onClick={() => setMobileOpen(false)}
        >
          <div
            style={{
              width: "min(340px, 88vw)",
              height: "100%",
              background: "var(--espresso)",
              color: "var(--ivory)",
              borderRight: "1px solid var(--border-gold)",
              padding: "20px 20px 28px",
              display: "flex",
              flexDirection: "column",
              overflowY: "auto",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: 16, borderBottom: "1px solid var(--border-dark)" }}>
              <div className="lo-brand">
                <span className="lo-brand-orb"><Sun size={15} /></span>
                <span className="lo-brand-title" style={{ fontSize: 19 }}>{STORE_CONFIG.brandName}</span>
              </div>
              <button type="button" className="lo-icon-btn" aria-label="Хаах" onClick={() => setMobileOpen(false)}>
                <X size={17} />
              </button>
            </div>

            <div style={{ display: "grid", gap: 6, marginTop: 18 }}>
              {DESKTOP_NAV.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  style={{
                    padding: "12px 14px",
                    borderRadius: 12,
                    fontSize: 14,
                    fontWeight: 600,
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid var(--border-dark)",
                  }}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div style={{ marginTop: 22, paddingTop: 16, borderTop: "1px solid var(--border-dark)", display: "grid", gap: 8, fontSize: 13.5 }}>
              <Link href="/journal" onClick={() => setMobileOpen(false)} style={{ padding: "6px 2px", color: "var(--sand)" }}>
                Гэрлийн мэдлэг (CRI, Температур)
              </Link>
              <Link href="/delivery" onClick={() => setMobileOpen(false)} style={{ padding: "6px 2px", color: "var(--sand)" }}>
                Хүргэлт &amp; Буцаах нөхцөл
              </Link>
              <Link href="/orders" onClick={() => setMobileOpen(false)} style={{ padding: "6px 2px", color: "var(--sand)" }}>
                Миний захиалгууд ({orders.length})
              </Link>
            </div>

            <div style={{ marginTop: "auto", paddingTop: 18, fontSize: 12, color: "var(--sand)" }}>
              <div style={{ fontWeight: 700, color: "#ffffff" }}>{STORE_CONFIG.storeLocation.shortAddress}</div>
              <div>Утас: {STORE_CONFIG.phone}</div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
