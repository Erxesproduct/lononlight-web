import catalogJson from "@/data/catalog.json";
import type { Article, Category, CatalogData, Product, ProductVideo } from "./types";

export const CATALOG = catalogJson as CatalogData;

export const CATEGORY_IDS = {
  LIGHT_LAB: 176275,
  LONON_LIGHT: 175628,
  SOLAR_LIGHTS: 175343,
  SWITCHES_SOCKETS: 178376,
  SWITCHES: 178377,
  SOCKETS: 178378,
  MAGNETIC_TRACK: 178379,
  ANTI_GLARE_SPOT: 175739,
  DOWN_LIGHT: 178354,
  CEILING_LIGHT: 178371,
  LED_LAMP: 178372,
  LED_STRIP: 178374,
  SCHOOL_LIGHT: 178375,
  COB_LIGHT: 178380,
  PANEL_LIGHT: 178381,
  OFFICE_LIGHT: 207576,
  FLOODLIGHT: 208656,
  T5_LIGHT: 208669,
  T8_LIGHT: 208670,
  SOLAR_TERRACE: 175629,
  SOLAR_DECOR: 176060,
  SOLAR_WALL: 176164,
  SOLAR_FLOOD: 176263,
} as const;

export function getAllProducts(): Product[] {
  return CATALOG.products;
}

export function getAllCategories(): Category[] {
  return CATALOG.categories;
}

export function getAllArticles(): Article[] {
  return CATALOG.articles;
}

export function getAllVideos(): ProductVideo[] {
  return CATALOG.videos;
}

export function getProductById(id: number): Product | undefined {
  return CATALOG.products.find((p) => p.id === id);
}

export function getProductsByCategory(categoryId: number): Product[] {
  return CATALOG.products.filter((p) => p.categoryIds.includes(categoryId));
}

export function getProductsByAtmosphere(atmosphere: string): Product[] {
  return CATALOG.products.filter((p) => p.inStock && p.atmospheres.includes(atmosphere));
}

export function getFeaturedEducationalArticles(): Article[] {
  const priorityIds = [40563, 38888, 39832, 38276, 38505];
  const prioritized = priorityIds
    .map((id) => CATALOG.articles.find((a) => a.id === id))
    .filter((a): a is Article => Boolean(a));
  const rest = CATALOG.articles.filter((a) => !priorityIds.includes(a.id));
  return [...prioritized, ...rest];
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const sameCategory = CATALOG.products.filter(
    (p) =>
      p.id !== product.id &&
      p.inStock &&
      (p.primaryCategoryId === product.primaryCategoryId ||
        p.categoryIds.some((cid) => product.categoryIds.includes(cid)))
  );
  const fallback = CATALOG.products.filter(
    (p) => p.id !== product.id && p.inStock && !sameCategory.some((s) => s.id === p.id)
  );
  return [...sameCategory, ...fallback].slice(0, limit);
}
