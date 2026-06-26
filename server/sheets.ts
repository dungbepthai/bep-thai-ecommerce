/**
 * Google Sheets Sync Helper — dùng gws CLI (đã xác thực với dungbepthai@gmail.com)
 * Spreadsheet: "Bepthaimall - Dữ liệu website"
 * ID: 1WntAoSiLjgTFdHGQvDWe6IArV9MtKmDJT0ANZJzKMNk
 * Thư mục: Bepthaimall (ID: 1zjAgrvePB9t3iD_bsU8TO8HOy8LFN4g3)
 */
import { execSync } from "child_process";
import { writeFileSync, unlinkSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";

export const BEPTHAIMALL_SHEET_ID = "1WntAoSiLjgTFdHGQvDWe6IArV9MtKmDJT0ANZJzKMNk";
export const BEPTHAIMALL_FOLDER_ID = "1zjAgrvePB9t3iD_bsU8TO8HOy8LFN4g3";
export const BEPTHAIMALL_SHEET_URL = "https://docs.google.com/spreadsheets/d/1WntAoSiLjgTFdHGQvDWe6IArV9MtKmDJT0ANZJzKMNk/edit";

export interface SheetsSyncConfig {
  sheetId: string;
  syncOrders: boolean;
  syncCustomers: boolean;
  syncProducts: boolean;
}

function gwsJson(subcommand: string, params: Record<string, string>, body: object): any {
  const tmpFile = join(tmpdir(), `gws_body_${Date.now()}.json`);
  try {
    writeFileSync(tmpFile, JSON.stringify(body), "utf8");
    const paramsStr = JSON.stringify(params);
    const cmd = `gws sheets ${subcommand} --params '${paramsStr}' --json "$(cat ${tmpFile})"`;
    const out = execSync(cmd, { encoding: "utf8", timeout: 30000, shell: "/bin/bash" });
    return JSON.parse(out);
  } catch (err: any) {
    const msg = (err.stdout ?? err.stderr ?? err.message ?? String(err)).slice(0, 400);
    throw new Error(`gws error [${subcommand}]: ${msg}`);
  } finally {
    try { unlinkSync(tmpFile); } catch (_) {}
  }
}

function gwsGet(subcommand: string, params: Record<string, string>): any {
  const paramsStr = JSON.stringify(params);
  try {
    const out = execSync(`gws sheets ${subcommand} --params '${paramsStr}'`, {
      encoding: "utf8",
      timeout: 15000,
      shell: "/bin/bash",
    });
    return JSON.parse(out);
  } catch (err: any) {
    const msg = (err.stdout ?? err.stderr ?? err.message ?? String(err)).slice(0, 400);
    throw new Error(`gws error [${subcommand}]: ${msg}`);
  }
}

async function ensureSheet(spreadsheetId: string, sheetTitle: string): Promise<void> {
  const meta = gwsGet("spreadsheets get", { spreadsheetId });
  const existing = (meta.sheets ?? []).find((s: any) => s.properties?.title === sheetTitle);
  if (!existing) {
    gwsJson(
      "spreadsheets batchUpdate",
      { spreadsheetId },
      { requests: [{ addSheet: { properties: { title: sheetTitle } } }] }
    );
  }
}

async function writeSheet(spreadsheetId: string, sheetTitle: string, rows: any[][]): Promise<void> {
  await ensureSheet(spreadsheetId, sheetTitle);
  // Clear existing content
  try {
    gwsJson("spreadsheets values clear", { spreadsheetId, range: `${sheetTitle}!A1:ZZ` }, {});
  } catch (_) {}

  if (rows.length === 0) return;

  gwsJson(
    "spreadsheets values batchUpdate",
    { spreadsheetId },
    {
      valueInputOption: "USER_ENTERED",
      data: [{ range: `${sheetTitle}!A1`, values: rows }],
    }
  );

  // Format header row (bold + background)
  try {
    const meta = gwsGet("spreadsheets get", { spreadsheetId });
    const sheet = (meta.sheets ?? []).find((s: any) => s.properties?.title === sheetTitle);
    if (sheet) {
      const sheetId = sheet.properties.sheetId;
      gwsJson("spreadsheets batchUpdate", { spreadsheetId }, {
        requests: [{
          repeatCell: {
            range: { sheetId, startRowIndex: 0, endRowIndex: 1 },
            cell: {
              userEnteredFormat: {
                backgroundColor: { red: 0.957, green: 0.263, blue: 0.212 },
                textFormat: { bold: true, foregroundColor: { red: 1, green: 1, blue: 1 } },
              }
            },
            fields: "userEnteredFormat(backgroundColor,textFormat)"
          }
        }]
      });
    }
  } catch (_) {}
}

function fmtDate(val: any): string {
  if (!val) return "";
  try { return new Date(val).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }); } catch { return String(val); }
}

function fmtMoney(val: any): number {
  return Number(val ?? 0);
}

export async function syncToSheets(
  config: SheetsSyncConfig,
  data: {
    orders?: any[];
    customers?: any[];
    products?: any[];
  }
): Promise<Record<string, string>> {
  const { sheetId } = config;
  const results: Record<string, string> = {};
  const now = fmtDate(new Date());

  // ── Đơn hàng ──────────────────────────────────────────────────────────────
  if (config.syncOrders && data.orders) {
    const header = [
      "ID", "Mã đơn", "Khách hàng", "SĐT", "Địa chỉ",
      "Tổng tiền", "Giảm giá", "Phí ship", "Thực thu",
      "Thanh toán", "Trạng thái", "Nguồn", "Ghi chú", "Ngày tạo"
    ];
    const rows = [
      header,
      ...data.orders.map((o) => [
        String(o.id ?? ""),
        o.orderCode ?? "",
        o.customerName ?? "",
        o.customerPhone ?? "",
        [o.shippingAddress, o.shippingWard, o.shippingDistrict, o.shippingProvince].filter(Boolean).join(", "),
        fmtMoney(o.subtotal),
        fmtMoney(o.discountAmount),
        fmtMoney(o.shippingFee),
        fmtMoney(o.total),
        o.paymentStatus ?? "",
        o.orderStatus ?? "",
        o.source ?? "",
        o.notes ?? "",
        fmtDate(o.createdAt),
      ]),
    ];
    await writeSheet(sheetId, "Đơn hàng", rows);
    results.orders = `${data.orders.length} đơn`;
  }

  // ── Khách hàng ────────────────────────────────────────────────────────────
  if (config.syncCustomers && data.customers) {
    const header = [
      "ID", "Họ tên", "SĐT", "Email", "Địa chỉ",
      "Tổng đơn", "Tổng chi tiêu", "Điểm tích lũy", "Nhóm KH", "Ngày tạo"
    ];
    const rows = [
      header,
      ...data.customers.map((c) => [
        String(c.id ?? ""),
        c.name ?? "",
        c.phone ?? "",
        c.email ?? "",
        [c.address, c.ward, c.district, c.province].filter(Boolean).join(", "),
        Number(c.totalOrders ?? 0),
        fmtMoney(c.totalSpent),
        Number(c.loyaltyPoints ?? 0),
        c.customerGroup ?? "Thường",
        fmtDate(c.createdAt),
      ]),
    ];
    await writeSheet(sheetId, "Khách hàng", rows);
    results.customers = `${data.customers.length} khách`;
  }

  // ── Sản phẩm ──────────────────────────────────────────────────────────────
  if (config.syncProducts && data.products) {
    const header = [
      "ID", "Tên sản phẩm", "SKU", "Slug", "Danh mục", "Thương hiệu",
      "Giá bán", "Giá gốc", "Giá vốn", "Tồn kho", "Đã bán",
      "Nổi bật", "Hàng mới", "Trạng thái", "Ngày tạo"
    ];
    const rows = [
      header,
      ...data.products.map((p) => [
        String(p.id ?? ""),
        p.name ?? "",
        p.sku ?? "",
        p.slug ?? "",
        String(p.categoryId ?? ""),
        String(p.brandId ?? ""),
        fmtMoney(p.price),
        fmtMoney(p.originalPrice),
        fmtMoney(p.costPrice),
        Number(p.stock ?? 0),
        Number(p.soldCount ?? 0),
        p.isFeatured ? "Có" : "Không",
        p.isNew ? "Có" : "Không",
        p.isActive ? "Đang bán" : "Ngừng bán",
        fmtDate(p.createdAt),
      ]),
    ];
    await writeSheet(sheetId, "Sản phẩm", rows);
    results.products = `${data.products.length} sản phẩm`;
  }

  // ── Tồn kho (snapshot) ────────────────────────────────────────────────────
  if (config.syncProducts && data.products) {
    const header = ["ID", "Tên sản phẩm", "SKU", "Tồn kho", "Đã bán", "Giá vốn", "Giá trị tồn", "Cập nhật lúc"];
    const rows = [
      header,
      ...data.products.map((p) => [
        String(p.id ?? ""),
        p.name ?? "",
        p.sku ?? "",
        Number(p.stock ?? 0),
        Number(p.soldCount ?? 0),
        fmtMoney(p.costPrice),
        fmtMoney(p.costPrice) * Number(p.stock ?? 0),
        now,
      ]),
    ];
    await writeSheet(sheetId, "Tồn kho", rows);
  }

  // ── Doanh thu (tổng hợp từ đơn hàng) ─────────────────────────────────────
  if (config.syncOrders && data.orders) {
    const completed = data.orders.filter((o) => o.orderStatus === "delivered" || o.paymentStatus === "paid");
    const totalRevenue = completed.reduce((s, o) => s + fmtMoney(o.total), 0);
    const totalOrders = data.orders.length;
    const completedCount = completed.length;
    const header = ["Chỉ số", "Giá trị"];
    const rows = [
      header,
      ["Tổng đơn hàng", totalOrders],
      ["Đơn hoàn thành", completedCount],
      ["Tổng doanh thu (đơn hoàn thành)", totalRevenue],
      ["Doanh thu trung bình/đơn", completedCount > 0 ? Math.round(totalRevenue / completedCount) : 0],
      ["Cập nhật lúc", now],
    ];
    await writeSheet(sheetId, "Doanh thu", rows);
    results.revenue = `${completedCount} đơn hoàn thành`;
  }

  return results;
}

/**
 * Tạo Spreadsheet mới trong Google Drive
 */
export function createSpreadsheet(title: string): { spreadsheetId: string; spreadsheetUrl: string } {
  const tmpFile = join(tmpdir(), `gws_create_${Date.now()}.json`);
  try {
    writeFileSync(tmpFile, JSON.stringify({ properties: { title } }), "utf8");
    const out = execSync(`gws sheets spreadsheets create --json "$(cat ${tmpFile})"`, {
      encoding: "utf8",
      timeout: 15000,
      shell: "/bin/bash",
    });
    const result = JSON.parse(out);
    return {
      spreadsheetId: result.spreadsheetId,
      spreadsheetUrl: result.spreadsheetUrl ?? `https://docs.google.com/spreadsheets/d/${result.spreadsheetId}/edit`,
    };
  } finally {
    try { unlinkSync(tmpFile); } catch (_) {}
  }
}
