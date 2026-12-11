import { Suspense } from "react";
import type { Metadata } from "next";
import { CatalogBrowser } from "@/components/CatalogBrowser";

export const metadata: Metadata = {
  title: "Бүх бүтээгдэхүүн | LONON LIGHT",
  description:
    "Гоёлын гэрэл (Light Lab), архитектурын гэрэлтүүлэг (Lonon light), нарны гадна гэрэл болон унтраалга, розеткагийн бүрэн каталог.",
};

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="lo-container lo-section" style={{ color: "var(--ink-muted)" }}>
          Гэрэлтүүлгийн каталогийг ачаалж байна...
        </div>
      }
    >
      <CatalogBrowser />
    </Suspense>
  );
}
