import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import sharp from "sharp";

const SHOP_URL = "https://lononlight.mn";
const API_BASE = "https://api.zochil.io/v3";
const SHOP_ID = 22329;

const SCENE_SOURCES = [
  {
    name: "hero-lonon.webp",
    src: "C:\\Users\\PC\\.t3\\userdata\\attachments\\9f493156-2215-4519-bce8-4d2b314ed1e2-b8f9bb11-925f-4c32-90b9-95f9227e2665.png",
    maxDim: 1920,
    cropTopRatio: 0,
  },
  {
    name: "scene-gallery.webp",
    src: "C:\\Users\\PC\\.t3\\userdata\\attachments\\9f493156-2215-4519-bce8-4d2b314ed1e2-b728e2b0-8898-4d5f-8199-b52c0ead89e6.png",
    maxDim: 1600,
    cropTopRatio: 0.16, // Trim top third-party brand banner bar cleanly
  },
  {
    name: "scene-beams.webp",
    src: "C:\\Users\\PC\\.t3\\userdata\\attachments\\9f493156-2215-4519-bce8-4d2b314ed1e2-a6a98df0-451f-4d7f-8923-518e9b65e6a9.png",
    maxDim: 1600,
    cropTopRatio: 0,
  },
  {
    name: "scene-akari.webp",
    src: "C:\\Users\\PC\\.t3\\userdata\\attachments\\9f493156-2215-4519-bce8-4d2b314ed1e2-50547e16-d9d7-4151-b719-0b9a555da9ed.png",
    maxDim: 1600,
    cropTopRatio: 0,
  },
  {
    name: "scene-architectural.webp",
    src: "C:\\Users\\PC\\.t3\\userdata\\attachments\\9f493156-2215-4519-bce8-4d2b314ed1e2-46e29e16-8a17-495a-aaeb-83f965d0d280.png",
    maxDim: 1600,
    cropTopRatio: 0,
  },
];

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "src", "data");
const IMG_DIR = path.join(ROOT, "public", "images");
const PROD_IMG_DIR = path.join(IMG_DIR, "products");
const BRAND_IMG_DIR = path.join(IMG_DIR, "brands");
const CAT_IMG_DIR = path.join(IMG_DIR, "categories");
const MEDIA_IMG_DIR = path.join(IMG_DIR, "media");
const SCENE_IMG_DIR = path.join(IMG_DIR, "scenes");

for (const dir of [DATA_DIR, IMG_DIR, PROD_IMG_DIR, BRAND_IMG_DIR, CAT_IMG_DIR, MEDIA_IMG_DIR, SCENE_IMG_DIR]) {
  fs.mkdirSync(dir, { recursive: true });
}

function cleanText(value) {
  if (!value || typeof value !== "string") return "";
  return value.replace(/\r\n/g, "\n").replace(/\u00a0/g, " ").replace(/\u2028/g, "\n").trim();
}

function stripHtml(html) {
  if (!html || typeof html !== "string") return "";
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|li|h1|h2|h3|h4|div|tr)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function extractNextProps(html) {
  const match = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!match) throw new Error("Could not find __NEXT_DATA__ script");
  return JSON.parse(match[1])?.props?.pageProps || {};
}

async function fetchHtml(url) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      Accept: "text/html,application/xhtml+xml",
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return await res.text();
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      Accept: "application/json",
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return await res.json();
}

function parseJsonSafe(str, fallback = []) {
  if (!str) return fallback;
  if (typeof str !== "string") return str;
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

function hashUrl(url) {
  return crypto.createHash("sha1").update(url).digest("hex").slice(0, 14);
}

const convertedUrlMap = new Map();

async function downloadToWebp(url, destDir, publicPrefix, maxDim = 860, quality = 80) {
  if (!url || typeof url !== "string" || !url.startsWith("http")) return null;
  const key = `${publicPrefix}:${url}:${maxDim}`;
  if (convertedUrlMap.has(key)) return convertedUrlMap.get(key);

  const fileName = `${hashUrl(url)}.webp`;
  const absPath = path.join(destDir, fileName);
  const publicPath = `${publicPrefix}/${fileName}`;

  if (fs.existsSync(absPath) && fs.statSync(absPath).size > 200) {
    convertedUrlMap.set(key, publicPath);
    return publicPath;
  }

  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0", Accept: "image/*,*/*;q=0.8" },
    });
    if (!res.ok) return url;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 100) return url;
    await sharp(buf)
      .rotate()
      .resize(maxDim, maxDim, { fit: "inside", withoutEnlargement: true })
      .webp({ quality, effort: 4 })
      .toFile(absPath);
    convertedUrlMap.set(key, publicPath);
    return publicPath;
  } catch {
    return url;
  }
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  async function next() {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await worker(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => next()));
  return results;
}

function extractImages(raw) {
  const urls = [];
  const parsed = parseJsonSafe(raw.images, []);
  if (Array.isArray(parsed)) {
    for (const entry of parsed) {
      if (typeof entry === "string" && entry.startsWith("http")) urls.push(entry);
      else if (entry?.url && typeof entry.url === "string" && entry.url.startsWith("http")) {
        urls.push(entry.url);
      }
    }
  }
  if (raw.thumbnail && typeof raw.thumbnail === "string" && raw.thumbnail.startsWith("http") && !urls.includes(raw.thumbnail)) {
    urls.unshift(raw.thumbnail);
  }
  if (raw.image && typeof raw.image === "string" && raw.image.startsWith("http") && !urls.includes(raw.image)) {
    urls.unshift(raw.image);
  }
  return Array.from(new Set(urls));
}

function detectAtmospheres(catIds, name, desc) {
  const hay = `${name} ${desc}`.toLowerCase();
  const tags = new Set();
  if (catIds.includes(176275)) {
    tags.add("warm-cozy");
    tags.add("artistic-sculptural");
  }
  if (catIds.includes(175343)) {
    tags.add("outdoor-garden");
  }
  if (catIds.includes(178379) || catIds.includes(178374) || catIds.includes(175739) || catIds.includes(178354)) {
    tags.add("minimal-modern");
  }
  if (
    catIds.includes(207576) ||
    catIds.includes(178381) ||
    catIds.includes(178375) ||
    catIds.includes(178372) ||
    catIds.includes(208670) ||
    catIds.includes(208669) ||
    catIds.includes(178371) ||
    catIds.includes(178380) ||
    catIds.includes(178376)
  ) {
    tags.add("bright-functional");
  }
  if (/akari|wabi|mushroom|donut|nesso|arch|sunset|floor|table|ширээ|шалны|уншлагын/i.test(hay)) {
    tags.add("warm-cozy");
    tags.add("artistic-sculptural");
  }
  if (/3000k|2700k|дулаан|шар туяа/i.test(hay)) tags.add("warm-cozy");
  if (/4000k|6000k|6500k|цагаан|оффис|сургууль/i.test(hay)) tags.add("bright-functional");
  if (/соронзон|track|minimal|linear|туузан/i.test(hay)) tags.add("minimal-modern");
  if (/нарны|solar|террасс|хананы|гадна|garden/i.test(hay)) tags.add("outdoor-garden");
  if (tags.size === 0) tags.add("minimal-modern");
  return Array.from(tags);
}

async function main() {
  console.log("1. Converting 5 official LONON LIGHT gallery scenes to local WebP...");
  for (const sc of SCENE_SOURCES) {
    if (!fs.existsSync(sc.src)) {
      console.warn(`   WARNING: Missing scene source ${sc.src}`);
      continue;
    }
    let pipeline = sharp(sc.src).rotate();
    if (sc.cropTopRatio > 0) {
      const meta = await sharp(sc.src).metadata();
      const top = Math.round((meta.height || 1000) * sc.cropTopRatio);
      pipeline = pipeline.extract({
        left: 0,
        top,
        width: meta.width || 1600,
        height: Math.max(200, (meta.height || 1000) - top),
      });
    }
    await pipeline
      .resize(sc.maxDim, sc.maxDim, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84, effort: 5 })
      .toFile(path.join(SCENE_IMG_DIR, sc.name));
    console.log(`   Saved public/images/scenes/${sc.name}`);
  }

  console.log("2. Fetching page 1 of lononlight.mn/products...");
  const page1Html = await fetchHtml(`${SHOP_URL}/products?page=1`);
  const pp1 = extractNextProps(page1Html);

  const shop = pp1.shop || pp1.currentShop || {};
  const categoriesRaw = pp1.categories || [];
  const brandsRaw = pp1.brands || [];
  const bestsellerIds = (pp1.bestsellerIds || []).map((id) => Number(id));
  const totalCount = Number(pp1.totalCount || 178);
  const perPage = Number(pp1.products?.length || 24);
  const totalPages = Math.max(1, Math.ceil(totalCount / perPage));

  const productMap = new Map();
  for (const p of pp1.products || []) {
    if (p?.id) productMap.set(Number(p.id), p);
  }
  console.log(`   totalCount=${totalCount}, perPage=${perPage}, totalPages=${totalPages}, page1=${productMap.size}`);

  console.log(`3. Fetching remaining product pages (2..${totalPages})...`);
  const pageNums = [];
  for (let p = 2; p <= totalPages; p++) pageNums.push(p);

  await runPool(pageNums, 4, async (page) => {
    const html = await fetchHtml(`${SHOP_URL}/products?page=${page}`);
    const pp = extractNextProps(html);
    for (const item of pp.products || []) {
      if (item?.id) productMap.set(Number(item.id), item);
    }
  });
  console.log(`   Collected ${productMap.size} unique products.`);

  console.log("4. Fetching individual product detail pages (descriptions, variants, exact stock)...");
  const rawList = Array.from(productMap.values());
  const detailMap = new Map();
  let detailDone = 0;

  await runPool(rawList, 8, async (item) => {
    const catId = item.category_id || (Array.isArray(item.category_ids) && item.category_ids[0]) || 175628;
    try {
      const html = await fetchHtml(`${SHOP_URL}/products/${catId}/${item.id}`);
      const pp = extractNextProps(html);
      if (pp.product) detailMap.set(Number(item.id), pp.product);
    } catch {
      // keep list record
    }
    detailDone++;
    if (detailDone % 40 === 0 || detailDone === rawList.length) {
      console.log(`   Fetched detail pages: ${detailDone}/${rawList.length}`);
    }
  });

  console.log("5. Fetching product videos, educational articles, banners, and /about...");
  const [videosRes, postsRes, bannersRes, aboutHtml] = await Promise.all([
    fetchJson(`${API_BASE}/storefront/product-videos/list/?shop_id=${SHOP_ID}`).catch(() => ({ data: [] })),
    fetchJson(`${API_BASE}/storefront/posts/${SHOP_ID}`).catch(() => ({ data: [] })),
    fetchJson(`${API_BASE}/storefront/banners/${SHOP_ID}`).catch(() => ({ data: [] })),
    fetchHtml(`${SHOP_URL}/about`).catch(() => ""),
  ]);

  let aboutData = {
    title: "Lonon Light — Гэрлийн ертөнц",
    body: "Lonon Light нь орчин үеийн гоёлын гэрэл (Light Lab), архитектурын LED гэрэлтүүлэг, нарны эрчим хүчний гадна гэрэл болон чанартай унтраалга, розеткийн албан ёсны дэлгүүр юм.",
    image: null,
  };
  if (aboutHtml) {
    try {
      const ad = extractNextProps(aboutHtml);
      if (ad?.page) {
        aboutData = {
          title: cleanText(ad.page.name || aboutData.title),
          body: stripHtml(ad.page.body || aboutData.body),
          image: ad.page.image || null,
        };
      }
    } catch {
      // ignore
    }
  }

  const childToParent = new Map();
  for (const cat of categoriesRaw) {
    for (const ch of cat.children || []) {
      childToParent.set(Number(ch.id), Number(cat.id));
    }
  }

  const brandById = new Map();
  for (const b of brandsRaw) brandById.set(Number(b.id), cleanText(b.name));

  const rawProducts = rawList.sort((a, b) => Number(b.id) - Number(a.id));

  const products = rawProducts.map((listItem) => {
    const id = Number(listItem.id);
    const detail = detailMap.get(id) || {};
    const p = { ...listItem, ...detail };

    const price = Math.round(Number(p.price || 0));
    const salePriceRaw =
      p.sale_price !== null && p.sale_price !== undefined && Number(p.sale_price) > 0
        ? Math.round(Number(p.sale_price))
        : p.sale_campaign_price !== null &&
            p.sale_campaign_price !== undefined &&
            Number(p.sale_campaign_price) > 0
          ? Math.round(Number(p.sale_campaign_price))
          : null;
    const hasSale = salePriceRaw !== null && salePriceRaw > 0 && price > 0 && salePriceRaw < price;
    const effectivePrice = hasSale ? salePriceRaw : price;
    const compareAtPrice = hasSale ? price : null;

    const rawImgs = extractImages(p);

    const catIds = new Set();
    if (p.category_id) catIds.add(Number(p.category_id));
    if (Array.isArray(p.category_ids)) {
      for (const cid of p.category_ids) catIds.add(Number(cid));
    }
    if (Array.isArray(p.categories)) {
      for (const c of p.categories) {
        if (typeof c === "number") catIds.add(c);
        else if (c?.id) catIds.add(Number(c.id));
      }
    }
    for (const cid of Array.from(catIds)) {
      const parentId = childToParent.get(cid);
      if (parentId) catIds.add(parentId);
    }
    const categoryIdList = Array.from(catIds);

    const brandId = p.brand_id ? Number(p.brand_id) : p.brand?.id ? Number(p.brand.id) : null;
    const brandName =
      (brandId && brandById.get(brandId)) ||
      cleanText(p.brand?.name || "") ||
      (categoryIdList.includes(176275) ? "Light Lab" : "Lonon");

    // Exact inventory per variant_id
    const inventoryByVariant = new Map();
    let productLevelStock = null;
    if (Array.isArray(p.inventories)) {
      for (const inv of p.inventories) {
        if (inv.variant_id) {
          const prev = inventoryByVariant.get(Number(inv.variant_id)) || 0;
          inventoryByVariant.set(
            Number(inv.variant_id),
            prev + (inv.status === "disabled" ? 0 : Math.max(0, Number(inv.stock || 0)))
          );
        } else {
          productLevelStock = (productLevelStock || 0) + Math.max(0, Number(inv.stock || 0));
        }
      }
    }

    const variants = [];
    if (Array.isArray(p.variants) && p.variants.length > 0) {
      const seen = new Set();
      for (const v of p.variants) {
        if (!v) continue;
        const optVal = Array.isArray(v.options)
          ? v.options
              .map((o) => cleanText(typeof o === "string" ? o : o?.value || ""))
              .filter(Boolean)
              .join(" / ")
          : cleanText(v.name || v.title || "");
        if (!optVal || seen.has(optVal)) continue;
        seen.add(optVal);

        const vStock = inventoryByVariant.has(Number(v.id))
          ? inventoryByVariant.get(Number(v.id))
          : v.status === "disabled"
            ? 0
            : Math.max(0, Number(p.total_stock ?? p.stock ?? 10));
        const vPrice = Math.round(Number(v.sale_price || v.price || effectivePrice));

        variants.push({
          id: String(v.id),
          name: optVal,
          optionTitle:
            Array.isArray(v.options) && v.options[0]?.title
              ? cleanText(v.options[0].title)
              : "Сонголт",
          price: vPrice > 0 ? vPrice : effectivePrice,
          stock: vStock,
          inStock: v.status !== "disabled" && vStock > 0,
        });
      }
    }

    const hasInvTracking = p.has_inventory === true;
    const computedStock =
      variants.length > 0
        ? variants.reduce((s, v) => s + v.stock, 0)
        : productLevelStock !== null
          ? productLevelStock
          : typeof p.total_stock === "number"
            ? p.total_stock
            : typeof p.stock === "number"
              ? p.stock
              : hasInvTracking
                ? 0
                : 10;

    const inStock =
      p.status === "disabled" || p.status === "out_of_stock"
        ? false
        : variants.length > 0
          ? variants.some((v) => v.inStock)
          : hasInvTracking
            ? computedStock > 0
            : true;

    const description = stripHtml(p.description || p.short_description || "");
    const atmospheres = detectAtmospheres(categoryIdList, cleanText(p.name), description);

    return {
      id,
      slug: String(p.slug || id),
      sku: cleanText(p.sku || p.code || `LO-${id}`),
      name: cleanText(p.name),
      description,
      price: effectivePrice,
      compareAtPrice,
      discountPercent:
        hasSale && compareAtPrice ? Math.round(((compareAtPrice - effectivePrice) / compareAtPrice) * 100) : 0,
      inStock,
      stock: computedStock,
      categoryIds: categoryIdList,
      primaryCategoryId: Number(p.category_id || categoryIdList[0] || 175628),
      brandId,
      brandName,
      atmospheres,
      isBestseller: bestsellerIds.includes(id),
      isFeatured: Boolean(p.featured),
      thumbnail: rawImgs[0] || "",
      images: rawImgs.slice(0, 6),
      variants,
      videoUrl: cleanText(p.product_video_url || p.video_url || "") || null,
      createdAt: p.created_at || null,
    };
  });

  console.log("6. Converting ALL product, brand, category, banner, video & article images to local WebP...");
  const productImgUrls = new Set();
  for (const prod of products) {
    if (prod.thumbnail) productImgUrls.add(prod.thumbnail);
    for (const img of prod.images.slice(0, 4)) productImgUrls.add(img);
  }
  console.log(`   Unique product images to convert: ${productImgUrls.size}`);

  let doneCount = 0;
  await runPool(Array.from(productImgUrls), 12, async (url) => {
    await downloadToWebp(url, PROD_IMG_DIR, "/images/products", 860, 80);
    doneCount++;
    if (doneCount % 100 === 0 || doneCount === productImgUrls.size) {
      console.log(`   Converted ${doneCount}/${productImgUrls.size} product images...`);
    }
  });

  for (const prod of products) {
    if (prod.thumbnail) {
      prod.thumbnail = await downloadToWebp(prod.thumbnail, PROD_IMG_DIR, "/images/products", 860, 80);
    }
    const mapped = [];
    for (const img of prod.images.slice(0, 4)) {
      const local = await downloadToWebp(img, PROD_IMG_DIR, "/images/products", 860, 80);
      if (local && !mapped.includes(local)) mapped.push(local);
    }
    prod.images = mapped.length > 0 ? mapped : prod.thumbnail ? [prod.thumbnail] : [];
  }

  const brands = [];
  for (const b of brandsRaw) {
    const cleanName = cleanText(b.name);
    const localImg = b.image ? await downloadToWebp(b.image, BRAND_IMG_DIR, "/images/brands", 380, 84) : null;
    const count = products.filter(
      (p) => p.brandId === Number(b.id) || p.brandName.toLowerCase() === cleanName.toLowerCase()
    ).length;
    brands.push({ id: Number(b.id), name: cleanName, image: localImg, count });
  }

  const categories = [];
  for (const c of categoriesRaw) {
    const cleanName = cleanText(c.name);
    const localImg = c.image ? await downloadToWebp(c.image, CAT_IMG_DIR, "/images/categories", 480, 82) : null;
    const children = (c.children || []).map((ch) => ({
      id: Number(ch.id),
      name: cleanText(ch.name),
      count: products.filter((p) => p.categoryIds.includes(Number(ch.id))).length,
    }));
    const count = products.filter((p) => p.categoryIds.includes(Number(c.id))).length;
    categories.push({ id: Number(c.id), name: cleanName, image: localImg, count, children });
  }

  const shopLogo = shop?.logo ? await downloadToWebp(shop.logo, MEDIA_IMG_DIR, "/images/media", 360, 86) : null;
  const aboutImage = aboutData.image
    ? await downloadToWebp(aboutData.image, MEDIA_IMG_DIR, "/images/media", 1200, 82)
    : null;

  const banners = [];
  for (const b of bannersRes?.data || []) {
    if (!b?.image || b.status === "disabled") continue;
    const localImg = await downloadToWebp(b.image, MEDIA_IMG_DIR, "/images/media", 1400, 82);
    banners.push({
      id: Number(b.id),
      title: cleanText(b.title || ""),
      image: localImg,
      position: b.position || "home_top",
      url: b.url || null,
    });
  }

  const articles = [];
  for (const post of postsRes?.data || []) {
    const localImg = post.image ? await downloadToWebp(post.image, MEDIA_IMG_DIR, "/images/media", 1000, 82) : null;
    let bodyText = stripHtml(post.body || post.content || post.summary || "");
    if (!bodyText && post.id) {
      try {
        const detail = await fetchJson(`${API_BASE}/storefront/posts/${SHOP_ID}/${post.id}`);
        bodyText = stripHtml(detail?.data?.body || detail?.body || "");
      } catch {
        // ignore
      }
    }
    articles.push({
      id: Number(post.id),
      title: cleanText(post.title),
      summary: cleanText(post.summary || bodyText.slice(0, 220)),
      body: bodyText,
      image: localImg,
      isFeatured: Boolean(post.is_featured),
      createdAt: post.created_at || null,
    });
  }

  const productById = new Map(products.map((p) => [p.id, p]));
  const videos = [];
  for (const v of videosRes?.data || []) {
    const imgs = parseJsonSafe(v.images, []);
    const thumbRaw = v.thumbnail || v.poster || imgs[0]?.url || (typeof imgs[0] === "string" ? imgs[0] : null);
    const localThumb = thumbRaw ? await downloadToWebp(thumbRaw, MEDIA_IMG_DIR, "/images/media", 720, 80) : null;
    const pid = v.product_id ? Number(v.product_id) : v.id ? Number(v.id) : null;
    const matched = pid ? productById.get(pid) : null;
    videos.push({
      id: Number(v.id || videos.length + 1),
      productId: matched ? matched.id : pid,
      name: cleanText(v.name || matched?.name || "Lonon Light видео"),
      price: matched?.price || 0,
      videoUrl: v.product_video_url || v.video_url || null,
      thumbnail: localThumb || matched?.thumbnail || null,
    });
  }

  const catalog = {
    importedAt: new Date().toISOString(),
    source: SHOP_URL,
    shopId: SHOP_ID,
    shop: {
      name: cleanText(shop?.name || "Lononlight"),
      logo: shopLogo,
      phone: cleanText(shop?.phone || "89110989"),
      email: cleanText(shop?.email || "narniigereltord@gmail.com"),
      address: cleanText(shop?.address || "Баянзүрх дүүрэг, 26-р хороо, Шинэ зуун айл, 174-р хаалга, Lonon light гэрлийн дэлгүүр"),
      facebookUrl: shop?.facebook_url || "https://www.facebook.com/profile.php?id=61557072827280",
      instagramUrl: shop?.instagram_url || "https://www.instagram.com/lononbrand/",
      youtubeUrl: shop?.youtube_url || "https://www.youtube.com/@NarniiGereltOrd",
      deliveryRule: cleanText(shop?.delivery_rule || ""),
      paymentRule: cleanText(shop?.payment_rule || ""),
      termsOfService: cleanText(shop?.terms_of_service || ""),
    },
    about: {
      ...aboutData,
      image: aboutImage,
    },
    stats: {
      totalProducts: products.length,
      inStockProducts: products.filter((p) => p.inStock).length,
      saleProducts: products.filter((p) => p.discountPercent > 0).length,
      lightLabCount: products.filter((p) => p.categoryIds.includes(176275)).length,
      lononLightCount: products.filter((p) => p.categoryIds.includes(175628)).length,
      solarCount: products.filter((p) => p.categoryIds.includes(175343)).length,
      switchesCount: products.filter((p) => p.categoryIds.includes(178376)).length,
      totalCategories: categories.length,
      totalBrands: brands.length,
      totalVideos: videos.length,
      totalArticles: articles.length,
    },
    bestsellerIds,
    banners,
    categories,
    brands,
    videos,
    articles,
    products,
  };

  fs.writeFileSync(path.join(DATA_DIR, "catalog.json"), JSON.stringify(catalog, null, 2), "utf-8");
  console.log("DONE! LONON LIGHT catalog summary:");
  console.log(JSON.stringify(catalog.stats, null, 2));
}

main().catch((err) => {
  console.error("IMPORT FAILED:", err);
  process.exit(1);
});
