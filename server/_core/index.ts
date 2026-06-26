import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { registerStorageProxy } from "./storageProxy";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { sdk } from "./sdk";
import * as db from "../db";
import { syncToSheets } from "../sheets";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(cookieParser());
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  registerStorageProxy(app);
  registerOAuthRoutes(app);

  // ─── Scheduled: Backup tự động lên Bepthaimall Drive ─────────────────────────
  app.post("/api/scheduled/backup-sheets", async (req, res) => {
    try {
      const user = await sdk.authenticateRequest(req);
      if (!user.isCron) return res.status(403).json({ error: "cron-only" });
      const { syncToSheets, BEPTHAIMALL_SHEET_ID } = await import('../sheets');
      console.log(`[Auto Backup] Triggered at ${new Date().toISOString()}`);
      const [orders, customers, products] = await Promise.all([
        db.getOrders({ limit: 10000 }).then(r => r?.items ?? []),
        db.getCustomers({ limit: 10000 }).then(r => r?.items ?? []),
        db.getProducts({ limit: 10000 }).then(r => r?.items ?? []),
      ]);
      const results = await syncToSheets(
        { sheetId: BEPTHAIMALL_SHEET_ID, syncOrders: true, syncCustomers: true, syncProducts: true },
        { orders, customers, products }
      );
      await db.updateSheetsSyncConfig({ lastSyncAt: new Date() } as any);
      console.log(`[Auto Backup] Done:`, results);
      return res.json({ ok: true, results, timestamp: new Date().toISOString() });
    } catch (err: any) {
      console.error("[Auto Backup] Error:", err);
      return res.status(500).json({ error: err.message, stack: err.stack, timestamp: new Date().toISOString() });
    }
  });

  // ─── Scheduled: Google Sheets Sync ─────────────────────────────────────────
  app.post("/api/scheduled/sheets-sync", async (req, res) => {
    try {
      const user = await sdk.authenticateRequest(req);
      if (!user.isCron) return res.status(403).json({ error: "cron-only" });
      const config = await db.getSheetsSyncConfig();
      if (!config || !config.isActive || !config.sheetId) {
        return res.json({ ok: true, skipped: "sheets sync not configured" });
      }
      console.log(`[Sheets Sync] Triggered at ${new Date().toISOString()} for sheet: ${config.sheetId}`);
      // Fetch data to sync
      const [orders, customers, products] = await Promise.all([
        config.syncOrders ? db.getOrders({ limit: 5000 }).then(r => r?.items) : Promise.resolve(undefined),
        config.syncCustomers ? db.getCustomers({ limit: 5000 }).then(r => r?.items) : Promise.resolve(undefined),
        config.syncProducts ? db.getProducts({ limit: 5000 }).then(r => r?.items) : Promise.resolve(undefined),
      ]);
      const results = await syncToSheets(
        {
          sheetId: config.sheetId,
          syncOrders: !!config.syncOrders,
          syncCustomers: !!config.syncCustomers,
          syncProducts: !!config.syncProducts,
        },
        { orders, customers, products }
      );
      // Update lastSyncAt
      await db.updateSheetsSyncConfig({ lastSyncAt: new Date() } as any);
      return res.json({ ok: true, results, timestamp: new Date().toISOString() });
    } catch (err: any) {
      console.error("[Sheets Sync] Error:", err);
      return res.status(500).json({ error: err.message, timestamp: new Date().toISOString() });
    }
  });

  // ─── Affiliate redirect: /ref/:slug → ghi nhận click + redirect về trang sản phẩm ───
  app.get("/ref/:slug", async (req, res) => {
    try {
      const { slug } = req.params;
      const link = await db.getAffiliateLinkBySlug(slug);
      if (!link) return res.redirect("/");

      // Xác định nguồn traffic
      const referer = req.headers.referer || req.headers.referrer as string || "";
      let source = "direct";
      if (referer.includes("facebook.com") || referer.includes("fb.com")) source = "facebook";
      else if (referer.includes("tiktok.com")) source = "tiktok";
      else if (referer.includes("zalo.me") || referer.includes("zalo.vn")) source = "zalo";
      else if (referer.includes("youtube.com")) source = "youtube";
      else if (referer.includes("google.com")) source = "google";
      else if (referer) source = "other";

      // Ghi nhận click bất đồng bộ
      db.recordAffiliateClick({
        staffId: link.staffId,
        productId: link.productId,
        affiliateLinkId: link.id,
        visitorIp: (req.headers["x-forwarded-for"] as string)?.split(",")[0] || req.ip || "",
        userAgent: req.headers["user-agent"] || "",
        referer: referer.slice(0, 500),
        source,
      }).catch(e => console.error("[Affiliate] click record error:", e));

      // Quy tắc 1: Last-click wins — set cookie bt_ref 7 ngày (ghi đè mọi click trước)
      // Quy tắc 3: Affiliate > Ads — cookie này không bị xóa bởi UTM params
      res.cookie("bt_ref", String(link.staffId), {
        httpOnly: false, // Frontend cần đọc để gắn vào đơn hàng
        maxAge: 60 * 60 * 24 * 7, // 7 ngày
        sameSite: "lax",
        path: "/",
      });

      // Tìm slug sản phẩm để redirect
      const dbConn = await db.getDb();
      let productSlug = "";
      if (dbConn) {
        const { products: productsTable } = await import("../../drizzle/schema");
        const { eq } = await import("drizzle-orm");
        const rows = await dbConn.select({ slug: productsTable.slug }).from(productsTable).where(eq(productsTable.id, link.productId)).limit(1);
        productSlug = rows[0]?.slug || "";
      }
      const dest = productSlug ? `/san-pham/${productSlug}` : `/`;
      return res.redirect(302, dest);
    } catch (err) {
      console.error("[Affiliate] redirect error:", err);
      return res.redirect("/");
    }
  });

  // ─── SEO: Sitemap.xml động ──────────────────────────────────────────────────
  app.get("/sitemap.xml", async (_req, res) => {
    try {
      const BASE = "https://bepthaimall.com";
      const products = await db.getProducts({ isActive: true, limit: 1000 });
      const staticUrls: { loc: string; priority: string; changefreq: string; lastmod?: string }[] = [
        { loc: BASE, priority: "1.0", changefreq: "daily" },
        { loc: `${BASE}/tim-kiem`, priority: "0.6", changefreq: "weekly" },
        { loc: `${BASE}/gio-hang`, priority: "0.4", changefreq: "monthly" },
      ];
      const productUrls = products.items.map((p) => ({
        loc: `${BASE}/san-pham/${p.slug}`,
        priority: "0.9",
        changefreq: "weekly",
        lastmod: new Date(p.updatedAt ?? p.createdAt ?? Date.now()).toISOString().split("T")[0],
      }));
      const allUrls = [...staticUrls, ...productUrls];
      const xml = [
        `<?xml version="1.0" encoding="UTF-8"?>`,
        `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
        ...allUrls.map((u) =>
          `  <url>\n    <loc>${u.loc}</loc>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ""}\n  </url>`
        ),
        `</urlset>`,
      ].join("\n");
      res.set("Content-Type", "application/xml");
      res.send(xml);
    } catch (err) {
      console.error("[Sitemap] error:", err);
      res.status(500).send("Error generating sitemap");
    }
  });

  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
