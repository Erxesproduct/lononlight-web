import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const PORT = 3097;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const CDP_PORT = 9337;
const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function walkFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkFiles(full));
    else out.push(full);
  }
  return out;
}

function assertImagesAreWebp() {
  const publicDir = path.join(process.cwd(), "public");
  const imagesDir = path.join(publicDir, "images");
  const allImgFiles = walkFiles(imagesDir);
  const nonWebp = allImgFiles.filter((f) => !f.toLowerCase().endsWith(".webp"));
  if (nonWebp.length > 0) {
    throw new Error(`Found non-WebP image files under public/images: ${nonWebp.slice(0, 5).join(", ")}`);
  }

  const requiredScenes = [
    "images/scenes/hero-lonon.webp",
    "images/scenes/scene-akari.webp",
    "images/scenes/scene-architectural.webp",
    "images/scenes/scene-beams.webp",
    "images/scenes/scene-gallery.webp",
  ];
  for (const rel of requiredScenes) {
    if (!fs.existsSync(path.join(publicDir, rel))) {
      throw new Error(`Missing required scene WebP: ${rel}`);
    }
  }

  const catalog = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/data/catalog.json"), "utf8"));
  let missingProductImages = 0;
  for (const prod of catalog.products) {
    const thumbPath = path.join(publicDir, prod.thumbnail.replace(/^\//, ""));
    if (!fs.existsSync(thumbPath)) missingProductImages++;
  }
  if (missingProductImages > 0) {
    throw new Error(`Missing ${missingProductImages} local product WebP thumbnails`);
  }

  console.log(
    `[OK] WebP image check: ${allImgFiles.length} local .webp files (0 non-WebP), ${catalog.products.length} product thumbnails verified.`
  );
}

async function waitForHttp(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await sleep(300);
  }
  throw new Error(`Timeout waiting for ${url}`);
}

async function createCdpClient(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });

  let nextId = 1;
  const pending = new Map();
  ws.onmessage = (evt) => {
    const msg = JSON.parse(String(evt.data));
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
      else resolve(msg.result);
    }
  };

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  const evalJs = async (expression) => {
    const res = await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`Browser JS error: ${res.exceptionDetails.text}`);
    }
    return res.result?.value;
  };

  const waitFor = async (predicateExpr, timeoutMs = 15000) => {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const val = await evalJs(`Boolean(${predicateExpr})`);
      if (val) return true;
      await sleep(250);
    }
    throw new Error(`Timeout waiting for condition: ${predicateExpr}`);
  };

  const navigate = async (url) => {
    await send("Page.navigate", { url });
    await waitFor(`document.readyState === "complete"`);
    await sleep(450);
  };

  return { send, evalJs, waitFor, navigate, close: () => ws.close() };
}

async function main() {
  assertImagesAreWebp();

  const nextBin = path.join(process.cwd(), "node_modules", "next", "dist", "bin", "next");
  const server = spawn(process.execPath, [nextBin, "start", "-p", String(PORT)], {
    cwd: process.cwd(),
    stdio: ["ignore", "pipe", "pipe"],
  });

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "lonon-chrome-"));
  let chrome = null;
  let cdp = null;

  try {
    await waitForHttp(`${BASE_URL}/`);

    // 1. Verify HTTP 200 on core routes
    const routes = [
      "/",
      "/products",
      "/products/985984",
      "/products/1008723",
      "/cart",
      "/checkout",
      "/orders",
      "/delivery",
      "/about",
      "/journal",
      "/wishlist",
    ];
    for (const r of routes) {
      const res = await fetch(`${BASE_URL}${r}`);
      if (res.status !== 200) {
        throw new Error(`Route ${r} returned HTTP ${res.status}`);
      }
    }
    console.log(`[OK] HTTP 200 verified across all ${routes.length} routes.`);

    // 2. Launch headless Chrome via CDP
    chrome = spawn(
      CHROME_PATH,
      [
        `--remote-debugging-port=${CDP_PORT}`,
        `--user-data-dir=${userDataDir}`,
        "--headless=new",
        "--disable-gpu",
        "--no-first-run",
        "--no-default-browser-check",
        "--window-size=1240,900",
        "about:blank",
      ],
      { stdio: "ignore" }
    );

    await waitForHttp(`http://127.0.0.1:${CDP_PORT}/json/version`, 20000);
    const targets = await (await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`)).json();
    const pageTarget = targets.find((t) => t.type === "page");
    if (!pageTarget?.webSocketDebuggerUrl) {
      throw new Error("Could not find Chrome page target for CDP");
    }

    cdp = await createCdpClient(pageTarget.webSocketDebuggerUrl);
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");

    // 3. Desktop 1240px header spacing & no overlap check
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 1240,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await cdp.navigate(`${BASE_URL}/`);
    await cdp.waitFor(`document.querySelector(".lo-brand") && document.querySelector(".lo-nav")`);

    const desktopMetrics = await cdp.evalJs(`(() => {
      const brand = document.querySelector(".lo-brand")?.getBoundingClientRect();
      const nav = document.querySelector(".lo-nav")?.getBoundingClientRect();
      const actions = document.querySelector(".lo-nav-actions")?.getBoundingClientRect();
      const imgs = Array.from(document.querySelectorAll("img"));
      const brokenImgs = imgs.filter((img) => img.complete && img.naturalWidth === 0).map((i) => i.src);
      return {
        brandToNavGap: brand && nav ? Math.round(nav.left - brand.right) : -1,
        navToActionsGap: nav && actions ? Math.round(actions.left - nav.right) : -1,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        brokenImgCount: brokenImgs.length,
        heroText: document.querySelector("h1")?.textContent?.trim() || "",
      };
    })()`);

    if (desktopMetrics.brandToNavGap < 8 || desktopMetrics.navToActionsGap < 8) {
      throw new Error(`Desktop 1240px header overlap detected: ${JSON.stringify(desktopMetrics)}`);
    }
    if (desktopMetrics.overflow > 2 || desktopMetrics.brokenImgCount > 0) {
      throw new Error(`Desktop layout/image failure: ${JSON.stringify(desktopMetrics)}`);
    }

    // Verify floating header sticks to viewport top on scroll (desktop)
    const desktopScrollHeader = await cdp.evalJs(`(async () => {
      window.scrollTo(0, 1400);
      await new Promise((r) => setTimeout(r, 250));
      const wrap = document.querySelector(".lo-header-wrap")?.getBoundingClientRect();
      const shell = document.querySelector(".lo-header-shell");
      return {
        scrollY: Math.round(window.scrollY),
        headerTop: wrap ? Math.round(wrap.top) : -999,
        scrolledAttr: shell?.getAttribute("data-scrolled"),
      };
    })()`);
    if (desktopScrollHeader.scrollY < 800 || desktopScrollHeader.headerTop < -2 || desktopScrollHeader.headerTop > 20 || desktopScrollHeader.scrolledAttr !== "true") {
      throw new Error(`Sticky header failed on desktop scroll: ${JSON.stringify(desktopScrollHeader)}`);
    }
    console.log(
      `[OK] Desktop 1240px verified: brand->nav gap ${desktopMetrics.brandToNavGap}px, nav->actions gap ${desktopMetrics.navToActionsGap}px, sticky header top=${desktopScrollHeader.headerTop}px at scrollY=${desktopScrollHeader.scrollY}px, overflow 0px, broken images 0.`
    );

    // 4. Mobile 360px & 375px layout, zero overflow, AND zero clipped buttons inside product cards on / and /products
    for (const mobileWidth of [360, 375]) {
      await cdp.send("Emulation.setDeviceMetricsOverride", {
        width: mobileWidth,
        height: 812,
        deviceScaleFactor: 2,
        mobile: true,
      });
      for (const checkPath of ["/", "/products"]) {
        await cdp.navigate(`${BASE_URL}${checkPath}`);
        const mobileMetrics = await cdp.evalJs(`(() => {
          const imgs = Array.from(document.querySelectorAll("img"));
          const brokenImgs = imgs.filter((img) => img.complete && img.naturalWidth === 0).length;
          const clippedCards = [];
          document.querySelectorAll(".lo-product-card").forEach((card) => {
            const cr = card.getBoundingClientRect();
            if (cr.width === 0) return;
            card.querySelectorAll("button, .lo-card-price, a").forEach((el) => {
              const er = el.getBoundingClientRect();
              if (er.width > 0 && (er.right > cr.right + 1 || er.left < cr.left - 1)) {
                clippedCards.push({
                  text: (el.textContent || "").trim().slice(0, 30),
                  elRight: Math.round(er.right),
                  cardRight: Math.round(cr.right),
                });
              }
            });
          });
          return {
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            brokenImgs,
            clippedCount: clippedCards.length,
            clippedSample: clippedCards.slice(0, 3),
          };
        })()`);
        if (mobileMetrics.overflow > 2 || mobileMetrics.brokenImgs > 0 || mobileMetrics.clippedCount > 0) {
          throw new Error(`Mobile ${mobileWidth}px on ${checkPath} failed: ${JSON.stringify(mobileMetrics)}`);
        }
      }
    }
    console.log(`[OK] Mobile 360px & 375px (/ and /products) verified: overflow 0px, clipped card elements 0, broken images 0.`);

    // Verify sticky header follows scroll on mobile 375px as well
    await cdp.navigate(`${BASE_URL}/`);
    const mobileScrollHeader = await cdp.evalJs(`(async () => {
      window.scrollTo(0, 1100);
      await new Promise((r) => setTimeout(r, 250));
      const wrap = document.querySelector(".lo-header-wrap")?.getBoundingClientRect();
      return {
        scrollY: Math.round(window.scrollY),
        headerTop: wrap ? Math.round(wrap.top) : -999,
      };
    })()`);
    if (mobileScrollHeader.scrollY < 600 || mobileScrollHeader.headerTop < -2 || mobileScrollHeader.headerTop > 20) {
      throw new Error(`Sticky header failed on mobile scroll: ${JSON.stringify(mobileScrollHeader)}`);
    }
    console.log(`[OK] Mobile 375px sticky header verified: headerTop=${mobileScrollHeader.headerTop}px at scrollY=${mobileScrollHeader.scrollY}px.`);

    // Reset to desktop for menu switching & E2E checkout test
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 1240,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });

    // 5. Menu-to-menu switching on /products (URL searchParams single source of truth)
    await cdp.navigate(`${BASE_URL}/products?category=176275`);
    await cdp.waitFor(`document.body.innerText.includes("55 бүтээгдэхүүн")`);

    await cdp.evalJs(`(() => {
      const link = Array.from(document.querySelectorAll("header a")).find((a) =>
        a.getAttribute("href")?.includes("category=175343")
      );
      if (link) link.click();
    })()`);
    await cdp.waitFor(
      `window.location.search.includes("category=175343") && document.body.innerText.includes("25 бүтээгдэхүүн")`
    );

    await cdp.evalJs(`(() => {
      const link = Array.from(document.querySelectorAll("header a")).find((a) =>
        a.getAttribute("href")?.includes("category=178376")
      );
      if (link) link.click();
    })()`);
    await cdp.waitFor(
      `window.location.search.includes("category=178376") && document.body.innerText.includes("25 бүтээгдэхүүн")`
    );
    console.log("[OK] Menu-to-menu switching verified: Гоёлын гэрэл (55) -> Нарны гэрэл (25) -> Унтраалга, розетка (25).");

    // 6. Full E2E Test Order: Product #985984 (45,000₮) -> Add to Cart -> Checkout (UB Zone A +8,000₮) -> Receipt (53,000₮)
    await cdp.navigate(`${BASE_URL}/products/985984`);
    await cdp.waitFor(`document.body.innerText.includes("Orange Macaron")`);

    await cdp.evalJs(`(() => {
      const btn = Array.from(document.querySelectorAll("button")).find((b) =>
        b.textContent?.includes("Сагсанд нэмэх")
      );
      if (!btn) throw new Error("Add to cart button not found");
      btn.click();
    })()`);
    await cdp.waitFor(`document.body.innerText.includes("Захиалга өгөх")`);

    await cdp.navigate(`${BASE_URL}/checkout`);
    await cdp.waitFor(`document.querySelector("#checkout-name") && document.body.innerText.includes("53,000₮")`);

    await cdp.evalJs(`(() => {
      const setNative = (sel, val) => {
        const el = document.querySelector(sel);
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(el, val);
        el.dispatchEvent(new Event("input", { bubbles: true }));
      };
      setNative("#checkout-name", "Тест Захиалагч");
      setNative("#checkout-phone", "89110989");
      setNative("#checkout-email", "test@lononlight.mn");
      setNative("#checkout-address", "БЗД 26-р хороо, Шинэ зуун айл, 174-р хаалга");
    })()`);

    await sleep(250);
    await cdp.evalJs(`(() => {
      const btn = document.querySelector('button[type="submit"]');
      if (!btn) throw new Error("Submit button not found");
      btn.click();
    })()`);

    await cdp.waitFor(`window.location.pathname === "/orders" && window.location.search.includes("new=LL-")`);
    await cdp.waitFor(
      `document.body.innerText.includes("ЗАХИАЛГЫН БАРИМТ") && document.body.innerText.includes("53,000₮") && document.body.innerText.includes("Orange Macaron")`
    );

    const receiptSummary = await cdp.evalJs(`(() => {
      const params = new URLSearchParams(window.location.search);
      return {
        orderNumber: params.get("new"),
        hasTotal: document.body.innerText.includes("53,000₮"),
        hasFee: document.body.innerText.includes("8,000₮"),
        hasProduct: document.body.innerText.includes("Orange Macaron"),
      };
    })()`);
    console.log(`[OK] E2E Test Order cart -> checkout -> receipt PASSED: ${JSON.stringify(receiptSummary)}`);
  } finally {
    try {
      cdp?.close();
    } catch {
      // ignore
    }
    try {
      chrome?.kill();
    } catch {
      // ignore
    }
    try {
      server?.kill();
    } catch {
      // ignore
    }
    await sleep(400);
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true });
    } catch {
      // Windows Chrome SQLite lock cleanup
    }
  }
}

main().catch((err) => {
  console.error("[FAIL]", err);
  process.exit(1);
});
