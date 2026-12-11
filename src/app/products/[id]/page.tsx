import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CATALOG, getProductById, getRelatedProducts } from "@/lib/catalog";
import { ProductDetailClient } from "@/components/ProductDetailClient";

export function generateStaticParams() {
  return CATALOG.products.map((p) => ({ id: String(p.id) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = getProductById(Number(id));
  if (!product) return { title: "Бүтээгдэхүүн олдсонгүй | LONON LIGHT" };
  return {
    title: `${product.name} | LONON LIGHT`,
    description: product.description || `${product.name} — LONON LIGHT албан ёсны каталог.`,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = getProductById(Number(id));
  if (!product) notFound();

  const related = getRelatedProducts(product, 4);
  return <ProductDetailClient product={product} related={related} />;
}
