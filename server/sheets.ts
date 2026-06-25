/**
 * Google Sheets Sync Helper
 * Sử dụng Service Account JSON để ghi dữ liệu vào Google Sheets.
 * Cấu hình qua Admin → Cài đặt → Google Sheets.
 */
import { google } from "googleapis";

export interface SheetsSyncConfig {
  sheetId: string;
  serviceAccountJson: string;
  syncOrders: boolean;
  syncCustomers: boolean;
  syncProducts: boolean;
}

function getAuth(serviceAccountJson: string) {
  const credentials = JSON.parse(serviceAccountJson);
  return new google.auth.GoogleAuth({
    credentials,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
}

async function ensureSheet(sheets: any, spreadsheetId: string, sheetTitle: string) {
  const meta = await sheets.spreadsheets.get({ spreadsheetId });
  const existing = meta.data.sheets?.find((s: any) => s.properties?.title === sheetTitle);
  if (!existing) {
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId,
      requestBody: {
        requests: [{ addSheet: { properties: { title: sheetTitle } } }],
      },
    });
  }
}

async function writeSheet(sheets: any, spreadsheetId: string, sheetTitle: string, rows: any[][]) {
  await ensureSheet(sheets, spreadsheetId, sheetTitle);
  // Clear existing content
  await sheets.spreadsheets.values.clear({
    spreadsheetId,
    range: `${sheetTitle}!A1:ZZ`,
  });
  // Write new data
  if (rows.length > 0) {
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: `${sheetTitle}!A1`,
      valueInputOption: "USER_ENTERED",
      requestBody: { values: rows },
    });
  }
}

export async function syncToSheets(
  config: SheetsSyncConfig,
  data: {
    orders?: any[];
    customers?: any[];
    products?: any[];
  }
) {
  const auth = getAuth(config.serviceAccountJson);
  const sheets = google.sheets({ version: "v4", auth });
  const spreadsheetId = config.sheetId;
  const results: Record<string, string> = {};

  if (config.syncOrders && data.orders) {
    const header = ["ID", "Mã đơn", "Khách hàng", "SĐT", "Tổng tiền", "Thanh toán", "Trạng thái", "Nguồn", "Ngày tạo"];
    const rows = [
      header,
      ...data.orders.map(o => [
        o.id,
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
    await writeSheet(sheets, spreadsheetId, "Đơn hàng", rows);
    results.orders = `${data.orders.length} đơn`;
  }

  if (config.syncCustomers && data.customers) {
    const header = ["ID", "Họ tên", "SĐT", "Email", "Địa chỉ", "Tổng đơn", "Tổng chi tiêu", "Ngày tạo"];
    const rows = [
      header,
      ...data.customers.map(c => [
        c.id,
        c.name ?? "",
        c.phone ?? "",
        c.email ?? "",
        [c.address, c.ward, c.district, c.province].filter(Boolean).join(", "),
        Number(c.totalOrders ?? 0),
        Number(c.totalSpent ?? 0),
        c.createdAt ? new Date(c.createdAt).toLocaleString("vi-VN") : "",
      ]),
    ];
    await writeSheet(sheets, spreadsheetId, "Khách hàng", rows);
    results.customers = `${data.customers.length} khách`;
  }

  if (config.syncProducts && data.products) {
    const header = ["ID", "Tên sản phẩm", "Slug", "Giá", "Giá gốc", "Danh mục", "Thương hiệu", "Tồn kho", "Đã bán", "Trạng thái"];
    const rows = [
      header,
      ...data.products.map(p => [
        p.id,
        p.name ?? "",
        p.slug ?? "",
        Number(p.price ?? 0),
        Number(p.originalPrice ?? 0),
        p.categoryId ?? "",
        p.brandId ?? "",
        Number(p.stock ?? 0),
        Number(p.soldCount ?? 0),
        p.isActive ? "Đang bán" : "Ngừng bán",
      ]),
    ];
    await writeSheet(sheets, spreadsheetId, "Sản phẩm", rows);
    results.products = `${data.products.length} sản phẩm`;
  }

  return results;
}
