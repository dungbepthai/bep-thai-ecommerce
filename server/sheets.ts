/**
 * Google Sheets Sync Helper — dùng gws CLI (đã xác thực với dungbepthai@gmail.com)
 * Không cần Service Account JSON. Chỉ cần Spreadsheet ID.
 */
import { execSync } from "child_process";
import { writeFileSync, unlinkSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";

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

async function getDefaultSheetTitle(spreadsheetId: string): Promise<string> {
  const meta = gwsGet("spreadsheets get", { spreadsheetId });
  const sheets = meta.sheets ?? [];
  return sheets[0]?.properties?.title ?? "Sheet1";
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
    gwsJson(
      "spreadsheets values clear",
      { spreadsheetId, range: `${sheetTitle}!A1:ZZ` },
      {}
    );
  } catch (_) {
    // ignore clear errors
  }

  if (rows.length === 0) return;

  // Write new data
  gwsJson(
    "spreadsheets values batchUpdate",
    { spreadsheetId },
    {
      valueInputOption: "USER_ENTERED",
      data: [{ range: `${sheetTitle}!A1`, values: rows }],
    }
  );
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

  if (config.syncOrders && data.orders) {
    const header = ["ID", "Ma don", "Khach hang", "SDT", "Tong tien", "Thanh toan", "Trang thai", "Nguon", "Ngay tao"];
    const rows = [
      header,
      ...data.orders.map((o) => [
        String(o.id ?? ""),
        o.orderCode ?? "",
        o.customerName ?? "",
        o.customerPhone ?? "",
        Number(o.total ?? 0),
        o.paymentStatus ?? "",
        o.orderStatus ?? "",
        o.source ?? "",
        o.createdAt ? new Date(o.createdAt).toLocaleString("vi-VN") : "",
      ]),
    ];
    await writeSheet(sheetId, "Don hang", rows);
    results.orders = `${data.orders.length} don`;
  }

  if (config.syncCustomers && data.customers) {
    const header = ["ID", "Ho ten", "SDT", "Email", "Dia chi", "Tong don", "Tong chi tieu", "Ngay tao"];
    const rows = [
      header,
      ...data.customers.map((c) => [
        String(c.id ?? ""),
        c.name ?? "",
        c.phone ?? "",
        c.email ?? "",
        [c.address, c.ward, c.district, c.province].filter(Boolean).join(", "),
        Number(c.totalOrders ?? 0),
        Number(c.totalSpent ?? 0),
        c.createdAt ? new Date(c.createdAt).toLocaleString("vi-VN") : "",
      ]),
    ];
    await writeSheet(sheetId, "Khach hang", rows);
    results.customers = `${data.customers.length} khach`;
  }

  if (config.syncProducts && data.products) {
    const header = ["ID", "Ten san pham", "Slug", "Gia", "Gia goc", "Danh muc", "Thuong hieu", "Ton kho", "Da ban", "Trang thai"];
    const rows = [
      header,
      ...data.products.map((p) => [
        String(p.id ?? ""),
        p.name ?? "",
        p.slug ?? "",
        Number(p.price ?? 0),
        Number(p.originalPrice ?? 0),
        String(p.categoryId ?? ""),
        String(p.brandId ?? ""),
        Number(p.stock ?? 0),
        Number(p.soldCount ?? 0),
        p.isActive ? "Dang ban" : "Ngung ban",
      ]),
    ];
    await writeSheet(sheetId, "San pham", rows);
    results.products = `${data.products.length} san pham`;
  }

  return results;
}

/**
 * Tạo Spreadsheet mới trong Google Drive của dungbepthai@gmail.com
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
