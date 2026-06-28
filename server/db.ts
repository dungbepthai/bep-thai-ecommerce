import { eq, desc, asc, like, and, or, inArray, sql, gte, lte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser, users,
  products, productImages, productReviews,
  brands, categories, tags,
  customers, orders, orderItems,
  vouchers, flashSales, staff,
  posts, postProducts, pixelSettings, sheetsSyncConfig, cartItems, adminAccounts,
  affiliateLinks, affiliateClicks, systemConfig,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── Users ────────────────────────────────────────────────────────────────────
export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;
  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    textFields.forEach((field) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    });
    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ─── Products ─────────────────────────────────────────────────────────────────
export async function getProducts(opts: {
  categoryId?: number;
  brandId?: number;
  search?: string;
  sort?: "featured" | "bestseller" | "newest" | "price_asc" | "price_desc";
  limit?: number;
  offset?: number;
  isActive?: boolean;
}) {
  const db = await getDb();
  if (!db) return { items: [], total: 0 };
  const conditions = [];
  if (opts.isActive !== undefined) conditions.push(eq(products.isActive, opts.isActive));
  if (opts.categoryId) conditions.push(eq(products.categoryId, opts.categoryId));
  if (opts.brandId) conditions.push(eq(products.brandId, opts.brandId));
  if (opts.search) conditions.push(like(products.name, `%${opts.search}%`));

  const orderBy = (() => {
    switch (opts.sort) {
      case "bestseller": return desc(products.soldCount);
      case "newest": return desc(products.createdAt);
      case "price_asc": return asc(products.price);
      case "price_desc": return desc(products.price);
      default: return desc(products.isFeatured);
    }
  })();

  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const [items, countResult] = await Promise.all([
    db.select().from(products).where(where).orderBy(orderBy).limit(opts.limit ?? 20).offset(opts.offset ?? 0),
    db.select({ count: sql<number>`count(*)` }).from(products).where(where),
  ]);
  // Attach primary image URL for each product
  const itemsWithImages = await Promise.all(items.map(async (p) => {
    const imgs = await db!.select({ url: productImages.url }).from(productImages)
      .where(and(eq(productImages.productId, p.id), eq(productImages.isPrimary, 1)))
      .limit(1);
    return { ...p, primaryImageUrl: imgs[0]?.url ?? null };
  }));
  return { items: itemsWithImages, total: Number(countResult[0]?.count ?? 0) };
}

export async function getProductBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
  return result[0] ?? null;
}

export async function getProductById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return result[0] ?? null;
}

export async function getProductImages(productId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(productImages).where(eq(productImages.productId, productId)).orderBy(asc(productImages.sortOrder));
}

export async function getProductReviews(productId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(productReviews).where(and(eq(productReviews.productId, productId), eq(productReviews.isApproved, true))).orderBy(desc(productReviews.createdAt));
}

export async function createProduct(data: any) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(products).values(data);
  return result;
}

export async function updateProduct(id: number, data: any) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  return db.update(products).set(data).where(eq(products.id, id));
}

export async function deleteProduct(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  return db.update(products).set({ isActive: false }).where(eq(products.id, id));
}

// ─── Brands & Categories ──────────────────────────────────────────────────────
export async function getBrands() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(brands).orderBy(asc(brands.name));
}

export async function getCategories() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(categories).orderBy(asc(categories.sortOrder));
}

export async function createBrand(data: any) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  return db.insert(brands).values(data);
}

export async function createCategory(data: any) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  return db.insert(categories).values(data);
}

// ─── Cart ─────────────────────────────────────────────────────────────────────
export async function getCartItems(sessionId: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(cartItems).where(eq(cartItems.sessionId, sessionId));
}

export async function upsertCartItem(sessionId: string, productId: number, quantity: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const existing = await db.select().from(cartItems).where(and(eq(cartItems.sessionId, sessionId), eq(cartItems.productId, productId))).limit(1);
  if (existing.length > 0) {
    return db.update(cartItems).set({ quantity }).where(and(eq(cartItems.sessionId, sessionId), eq(cartItems.productId, productId)));
  }
  return db.insert(cartItems).values({ sessionId, productId, quantity });
}

export async function removeCartItem(sessionId: string, productId: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  return db.delete(cartItems).where(and(eq(cartItems.sessionId, sessionId), eq(cartItems.productId, productId)));
}

export async function clearCart(sessionId: string) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  return db.delete(cartItems).where(eq(cartItems.sessionId, sessionId));
}

// ─── Vouchers ─────────────────────────────────────────────────────────────────
export async function getVoucherByCode(code: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(vouchers).where(and(eq(vouchers.code, code), eq(vouchers.isActive, true))).limit(1);
  return result[0] ?? null;
}

export async function getVouchers() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(vouchers).orderBy(desc(vouchers.createdAt));
}

// ─── Flash Sales ──────────────────────────────────────────────────────────────
export async function getActiveFlashSales() {
  const db = await getDb();
  if (!db) return [];
  const now = new Date();
  return db.select().from(flashSales).where(and(eq(flashSales.isActive, true), lte(flashSales.startDate, now), gte(flashSales.endDate, now)));
}

export async function getFlashSales() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(flashSales).orderBy(desc(flashSales.createdAt));
}

// ─── Orders ───────────────────────────────────────────────────────────────────
export async function createOrder(orderData: any, items: any[]) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const orderCode = `BT-${Date.now()}`;
  await db.insert(orders).values({ ...orderData, orderCode });
  const [newOrder] = await db.select().from(orders).where(eq(orders.orderCode, orderCode)).limit(1);
  if (newOrder && items.length > 0) {
    await db.insert(orderItems).values(items.map((item) => ({ ...item, orderId: newOrder.id })));
  }
  return newOrder;
}

export async function getOrders(opts: { status?: string; search?: string; limit?: number; offset?: number }) {
  const db = await getDb();
  if (!db) return { items: [], total: 0 };
  const conditions = [];
  if (opts.status) conditions.push(eq(orders.orderStatus, opts.status as any));
  if (opts.search) conditions.push(like(orders.customerName, `%${opts.search}%`));
  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const [items, countResult] = await Promise.all([
    db.select().from(orders).where(where).orderBy(desc(orders.createdAt)).limit(opts.limit ?? 20).offset(opts.offset ?? 0),
    db.select({ count: sql<number>`count(*)` }).from(orders).where(where),
  ]);
  return { items, total: Number(countResult[0]?.count ?? 0) };
}

export async function getOrderById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
  return result[0] ?? null;
}

export async function getOrderByCode(code: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(orders).where(eq(orders.orderCode, code)).limit(1);
  return result[0] ?? null;
}

export async function getOrderItems(orderId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
}

export async function updateOrderStatus(id: number, status: string, paymentStatus?: string) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const data: any = { orderStatus: status };
  if (paymentStatus) data.paymentStatus = paymentStatus;
  return db.update(orders).set(data).where(eq(orders.id, id));
}

// ─── Customers ────────────────────────────────────────────────────────────────
export async function getCustomers(opts: { search?: string; limit?: number; offset?: number }) {
  const db = await getDb();
  if (!db) return { items: [], total: 0 };
  const conditions = [];
  if (opts.search) conditions.push(like(customers.name, `%${opts.search}%`));
  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const [items, countResult] = await Promise.all([
    db.select().from(customers).where(where).orderBy(desc(customers.createdAt)).limit(opts.limit ?? 20).offset(opts.offset ?? 0),
    db.select({ count: sql<number>`count(*)` }).from(customers).where(where),
  ]);
  return { items, total: Number(countResult[0]?.count ?? 0) };
}

export async function getCustomerById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(customers).where(eq(customers.id, id)).limit(1);
  return result[0] ?? null;
}

// ─── Staff ────────────────────────────────────────────────────────────────────
export async function getStaff() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(staff).where(eq(staff.isActive, true)).orderBy(desc(staff.totalRevenue));
}

export async function getStaffByAffiliateCode(code: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(staff).where(eq(staff.affiliateCode, code)).limit(1);
  return result[0] ?? null;
}

// ─── Dashboard Analytics ──────────────────────────────────────────────────────
export async function getDashboardStats() {
  const db = await getDb();
  if (!db) return null;
  const [totalOrders] = await db.select({ count: sql<number>`count(*)`, revenue: sql<number>`sum(total)` }).from(orders);
  const [paidOrders] = await db.select({ count: sql<number>`count(*)`, revenue: sql<number>`sum(total)` }).from(orders).where(eq(orders.paymentStatus, "paid"));
  const [totalCustomers] = await db.select({ count: sql<number>`count(*)` }).from(customers);
  const [totalProducts] = await db.select({ count: sql<number>`count(*)` }).from(products).where(eq(products.isActive, true));
  const topProducts = await db.select({ id: products.id, name: products.name, soldCount: products.soldCount, price: products.price }).from(products).where(eq(products.isActive, true)).orderBy(desc(products.soldCount)).limit(10);
  const sourceStats = await db.select({ source: orders.source, count: sql<number>`count(*)` }).from(orders).groupBy(orders.source).orderBy(desc(sql`count(*)`));
  const staffStats = await db.select({ staffId: orders.staffId, count: sql<number>`count(*)`, revenue: sql<number>`sum(total)` }).from(orders).where(sql`staffId IS NOT NULL`).groupBy(orders.staffId);
  return {
    totalOrders: Number(totalOrders?.count ?? 0),
    totalRevenue: Number(totalOrders?.revenue ?? 0),
    paidRevenue: Number(paidOrders?.revenue ?? 0),
    totalCustomers: Number(totalCustomers?.count ?? 0),
    totalProducts: Number(totalProducts?.count ?? 0),
    topProducts,
    sourceStats,
    staffStats,
  };
}

// ─── Posts ────────────────────────────────────────────────────────────────────
export async function getPosts(opts: { published?: boolean; limit?: number; offset?: number }) {
  const db = await getDb();
  if (!db) return { items: [], total: 0 };
  const conditions = [];
  if (opts.published !== undefined) conditions.push(eq(posts.isPublished, opts.published));
  const where = conditions.length > 0 ? and(...conditions) : undefined;
  const [items, countResult] = await Promise.all([
    db.select().from(posts).where(where).orderBy(desc(posts.createdAt)).limit(opts.limit ?? 20).offset(opts.offset ?? 0),
    db.select({ count: sql<number>`count(*)` }).from(posts).where(where),
  ]);
  return { items, total: Number(countResult[0]?.count ?? 0) };
}

// ─── Pixel Settings ───────────────────────────────────────────────────────────
export async function getPixelSettings() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(pixelSettings);
}

export async function updatePixelSetting(platform: string, data: any) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const existing = await db.select().from(pixelSettings).where(eq(pixelSettings.platform, platform as any)).limit(1);
  if (existing.length > 0) {
    return db.update(pixelSettings).set({ ...data, updatedAt: new Date() }).where(eq(pixelSettings.platform, platform as any));
  } else {
    return db.insert(pixelSettings).values({ platform: platform as any, ...data, updatedAt: new Date() });
  }
}

// ─── Sheets Sync ──────────────────────────────────────────────────────────────
export async function getSheetsSyncConfig() {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(sheetsSyncConfig).limit(1);
  return result[0] ?? null;
}

export async function updateSheetsSyncConfig(data: any) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const existing = await getSheetsSyncConfig();
  if (existing) {
    return db.update(sheetsSyncConfig).set(data).where(eq(sheetsSyncConfig.id, existing.id));
  }
  return db.insert(sheetsSyncConfig).values(data);
}

// ─── Reviews ─────────────────────────────────────────────────────────────────
export async function getAdminReviews(opts: { status?: string }) {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select({
    id: productReviews.id,
    productId: productReviews.productId,
    rating: productReviews.rating,
    reviewerName: productReviews.customerName,
    content: productReviews.comment,
    status: productReviews.isApproved,
    createdAt: productReviews.createdAt,
    productName: products.name,
  })
    .from(productReviews)
    .leftJoin(products, eq(products.id, productReviews.productId))
    .orderBy(desc(productReviews.createdAt));
  // Map isApproved boolean to status string for UI
  const mapped = rows.map((r) => ({
    ...r,
    status: r.status === true ? "approved" : r.status === false ? "rejected" : "pending",
  }));
  if (opts.status === "approved") return mapped.filter((r) => r.status === "approved");
  if (opts.status === "rejected") return mapped.filter((r) => r.status === "rejected");
  if (opts.status === "pending") return mapped.filter((r) => r.status === "pending");
  return mapped;
}

export async function updateReviewStatus(id: number, status: string) {
  const db = await getDb();
  if (!db) return;
  const isApproved = status === "approved" ? true : status === "rejected" ? false : null;
  await db.update(productReviews).set({ isApproved: isApproved as any }).where(eq(productReviews.id, id));
}

export async function createReview(data: {
  productId: number;
  rating: number;
  title?: string;
  content?: string;
  reviewerName?: string;
  reviewerEmail?: string;
  images?: string[];
  isVerified?: boolean;
  isApproved?: boolean;
}) {
  const db = await getDb();
  if (!db) return null;
  const [result] = await db.insert(productReviews).values({
    productId: data.productId,
    customerName: data.reviewerName ?? "Khách hàng",
    rating: data.rating,
    comment: data.content ?? null,
    images: data.images ?? [],
    isVerified: data.isVerified ?? false,
    isApproved: data.isApproved ?? false,
  });
  // Cập nhật reviewCount và rating trung bình
  const allReviews = await db.select().from(productReviews)
    .where(and(eq(productReviews.productId, data.productId), eq(productReviews.isApproved, true)));
  const count = allReviews.length;
  const avg = count > 0 ? allReviews.reduce((s, r) => s + r.rating, 0) / count : 0;
  await db.update(products).set({ reviewCount: count, rating: avg.toFixed(1) as any }).where(eq(products.id, data.productId));
  return result;
}

export async function adminUpdateReview(data: {
  id: number;
  customerName: string;
  rating: number;
  comment?: string;
  images?: string[];
  isVerified?: boolean;
}) {
  const db = await getDb();
  if (!db) return null;
  await db.update(productReviews).set({
    customerName: data.customerName,
    rating: data.rating,
    comment: data.comment ?? null,
    images: data.images ?? [],
    isVerified: data.isVerified ?? true,
  }).where(eq(productReviews.id, data.id));
  // Cập nhật rating trung bình sản phẩm
  const [review] = await db.select({ productId: productReviews.productId }).from(productReviews).where(eq(productReviews.id, data.id));
  if (review) {
    const allReviews = await db.select().from(productReviews)
      .where(and(eq(productReviews.productId, review.productId), eq(productReviews.isApproved, true)));
    const count = allReviews.length;
    const avg = count > 0 ? allReviews.reduce((s, r) => s + r.rating, 0) / count : 0;
    await db.update(products).set({ reviewCount: count, rating: avg.toFixed(1) as any }).where(eq(products.id, review.productId));
  }
  return { success: true };
}
export async function adminDeleteReview(id: number) {
  const db = await getDb();
  if (!db) return;
  await db.delete(productReviews).where(eq(productReviews.id, id));
}

// ─── Customer Auth ────────────────────────────────────────────────────────────
export async function getCustomerByPhone(phone: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(customers).where(eq(customers.phone, phone)).limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function createCustomer(data: { name: string; phone: string; email?: string }) {
  const db = await getDb();
  if (!db) return { id: 0, name: data.name, phone: data.phone, email: null, address: null, city: null, totalOrders: 0, totalSpent: "0", source: null, notes: null, createdAt: new Date(), updatedAt: new Date() };
  const [result] = await db.insert(customers).values({
    name: data.name,
    phone: data.phone,
    email: data.email ?? null,
    totalOrders: 0,
    totalSpent: "0" as any,
    source: "website",
  });
  const inserted = await db.select().from(customers).where(eq(customers.phone, data.phone)).limit(1);
  return inserted[0];
}

export async function getOrdersByPhone(phone: string) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(orders).where(eq(orders.customerPhone, phone)).orderBy(desc(orders.createdAt)).limit(20);
}

// ─── Staff Auth ───────────────────────────────────────────────────────────────
export async function getStaffByPhoneAndCode(phone: string, affiliateCode: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(staff)
    .where(and(eq(staff.phone, phone), eq(staff.affiliateCode, affiliateCode)))
    .limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function getOrdersByAffiliateCode(affiliateCode: string, limit = 50, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  // Tìm staffId từ affiliateCode
  const staffRow = await db.select({ id: staff.id }).from(staff).where(eq(staff.affiliateCode, affiliateCode)).limit(1);
  if (!staffRow.length) return [];
  const staffId = staffRow[0].id;
  // Bao gồm cả đơn trực tiếp (staffId) và đơn referral (last-click cookie)
  return db.select().from(orders)
    .where(or(eq(orders.staffId, staffId), eq(orders.referredByStaffId, staffId)))
    .orderBy(desc(orders.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getStaffStatsByCode(affiliateCode: string) {
  const db = await getDb();
  if (!db) return null;
  const staffRow = await db.select().from(staff).where(eq(staff.affiliateCode, affiliateCode)).limit(1);
  if (!staffRow.length) return null;
  const s = staffRow[0];
  // Đếm đơn hàng theo trạng thái
  // Bao gồm cả đơn trực tiếp và đơn referral (last-click 7 ngày)
  const allOrders = await db.select({
    total: orders.total,
    orderStatus: orders.orderStatus,
    paymentStatus: orders.paymentStatus,
    createdAt: orders.createdAt,
    referredByStaffId: orders.referredByStaffId,
    referredCommission: orders.referredCommission,
  }).from(orders).where(or(eq(orders.staffId, s.id), eq(orders.referredByStaffId, s.id)));

  const totalOrders = allOrders.length;
  const deliveredOrders = allOrders.filter(o => o.orderStatus === 'delivered');
  const totalRevenue = deliveredOrders.reduce((sum, o) => sum + Number(o.total), 0);
  const commission = Number(s.commission ?? 5);
  const totalCommission = totalRevenue * commission / 100;

  // Đơn tháng này
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthOrders = allOrders.filter(o => new Date(o.createdAt) >= startOfMonth);
  const monthRevenue = monthOrders.filter(o => o.orderStatus === 'delivered').reduce((sum, o) => sum + Number(o.total), 0);
  const monthCommission = monthRevenue * commission / 100;

  return {
    staff: s,
    totalOrders,
    totalRevenue,
    totalCommission,
    commissionRate: commission,
    monthOrders: monthOrders.length,
    monthRevenue,
    monthCommission,
    pendingOrders: allOrders.filter(o => ['pending','confirmed','processing','shipping'].includes(o.orderStatus)).length,
  };
}

export async function getPostBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(posts).where(eq(posts.slug, slug)).limit(1);
  return result[0] ?? null;
}

// ─── Staff CRUD (Admin) ───────────────────────────────────────────────────────
export async function getAllStaff() {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(staff).orderBy(desc(staff.createdAt));
}

export async function getStaffById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(staff).where(eq(staff.id, id)).limit(1);
  return result[0] ?? null;
}

export async function createStaffMember(data: {
  name: string;
  phone?: string;
  email?: string;
  username?: string;
  passwordHash?: string;
  affiliateCode: string;
  commission?: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const [result] = await db.insert(staff).values({
    name: data.name,
    phone: data.phone,
    email: data.email,
    username: data.username,
    passwordHash: data.passwordHash,
    affiliateCode: data.affiliateCode.toUpperCase(),
    commission: data.commission?.toString() ?? "5.00",
    isActive: true,
  });
  return { id: (result as any).insertId };
}

export async function updateStaffMember(id: number, data: {
  name?: string;
  phone?: string;
  email?: string;
  username?: string;
  passwordHash?: string;
  commission?: number;
  isActive?: boolean;
  avatarUrl?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const updateData: any = { ...data };
  if (data.commission !== undefined) updateData.commission = data.commission.toString();
  await db.update(staff).set(updateData).where(eq(staff.id, id));
  return { success: true };
}

export async function deleteStaffMember(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(staff).where(eq(staff.id, id));
  return { success: true };
}

export async function getStaffByUsername(username: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(staff)
    .where(eq(staff.username, username))
    .limit(1);
  return result[0] ?? null;
}

// ─── Admin Accounts ───────────────────────────────────────────────────────────
export async function getAdminByUsername(username: string) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(adminAccounts).where(eq(adminAccounts.username, username)).limit(1);
  return rows[0] ?? null;
}

export async function createAdminAccount(data: { username: string; passwordHash: string; fullName?: string }) {
  const db = await getDb();
  if (!db) return;
  await db.insert(adminAccounts).values({ username: data.username, passwordHash: data.passwordHash, fullName: data.fullName ?? "Admin" });
}

export async function updateAdminPassword(id: number, passwordHash: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(adminAccounts).set({ passwordHash }).where(eq(adminAccounts.id, id));
}

export async function listAdminAccounts() {
  const db = await getDb();
  if (!db) return [];
  return db.select({ id: adminAccounts.id, username: adminAccounts.username, fullName: adminAccounts.fullName, isActive: adminAccounts.isActive, createdAt: adminAccounts.createdAt }).from(adminAccounts).orderBy(adminAccounts.createdAt);
}

// ─── Flash Sales CRUD ─────────────────────────────────────────────────────────
export async function createFlashSale(data: {
  name: string; type: "flash_sale" | "mega_sale"; discountPercent: number;
  startDate: Date; endDate: Date; isActive: boolean; productIds: number[];
}) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.insert(flashSales).values(data);
  const [row] = await db.select().from(flashSales).orderBy(desc(flashSales.createdAt)).limit(1);
  return row;
}

export async function updateFlashSale(id: number, data: Partial<{
  name: string; type: "flash_sale" | "mega_sale"; discountPercent: number;
  startDate: Date; endDate: Date; isActive: boolean; productIds: number[];
}>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(flashSales).set(data).where(eq(flashSales.id, id));
  const [row] = await db.select().from(flashSales).where(eq(flashSales.id, id)).limit(1);
  return row;
}

export async function deleteFlashSale(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(flashSales).where(eq(flashSales.id, id));
  return { success: true };
}

// ─── Customer Password Auth ────────────────────────────────────────────────────
export async function getCustomerByPhoneWithPassword(phone: string) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.select().from(customers).where(eq(customers.phone, phone)).limit(1);
  return result[0] ?? null;
}

export async function updateCustomerPassword(id: number, passwordHash: string) {
  const db = await getDb();
  if (!db) return;
  await db.update(customers).set({ passwordHash } as any).where(eq(customers.id, id));
}

// ─── Product Images Write ─────────────────────────────────────────────────────
export async function setProductImages(productId: number, imageUrls: { url: string; altText?: string }[]) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  // Xóa ảnh cũ
  await db.delete(productImages).where(eq(productImages.productId, productId));
  if (imageUrls.length === 0) return [];
  // Chèn ảnh mới theo thứ tự
  const rows = imageUrls.map((img, i) => ({
    productId,
    url: img.url,
    altText: img.altText ?? null,
    sortOrder: i,
    isPrimary: i === 0 ? 1 : 0,
  }));
  await db.insert(productImages).values(rows as any);
  return rows;
}

// ─── Affiliate Links ──────────────────────────────────────────────────────────
export async function getOrCreateAffiliateLink(staffId: number, productId: number): Promise<string> {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const existing = await db.select().from(affiliateLinks)
    .where(and(eq(affiliateLinks.staffId, staffId), eq(affiliateLinks.productId, productId)))
    .limit(1);
  if (existing[0]) return existing[0].slug;
  // Generate unique slug: staffId + productId + random
  const slug = `${staffId}-${productId}-${Math.random().toString(36).slice(2, 8)}`;
  await db.insert(affiliateLinks).values({ staffId, productId, slug });
  return slug;
}

export async function getAffiliateLinkBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(affiliateLinks).where(eq(affiliateLinks.slug, slug)).limit(1);
  return rows[0] ?? null;
}

export async function recordAffiliateClick(data: {
  staffId: number; productId: number; affiliateLinkId?: number;
  visitorIp?: string; userAgent?: string; referer?: string; source?: string;
}) {
  const db = await getDb();
  if (!db) return;
  await db.insert(affiliateClicks).values(data);
}

export async function getAffiliateStats(staffId: number) {
  const db = await getDb();
  if (!db) return { totalClicks: 0, byProduct: [], bySource: [], byDay: [] };
  const clicks = await db.select().from(affiliateClicks)
    .where(eq(affiliateClicks.staffId, staffId));

  // By product
  const byProductMap: Record<number, number> = {};
  const bySourceMap: Record<string, number> = {};
  const byDayMap: Record<string, number> = {};

  for (const c of clicks) {
    byProductMap[c.productId] = (byProductMap[c.productId] ?? 0) + 1;
    const src = c.source ?? "direct";
    bySourceMap[src] = (bySourceMap[src] ?? 0) + 1;
    const day = c.createdAt.toISOString().slice(0, 10);
    byDayMap[day] = (byDayMap[day] ?? 0) + 1;
  }

  // Today & week
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const todayClicks = clicks.filter(c => c.createdAt.toISOString().slice(0, 10) === todayStr).length;
  const weekClicks = clicks.filter(c => c.createdAt >= weekAgo).length;

  // Total links
  const links = await db.select().from(affiliateLinks).where(eq(affiliateLinks.staffId, staffId));
  const totalLinks = links.length;

  // Top products with names
  const topProductIds = Object.entries(byProductMap)
    .sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([id]) => Number(id));
  const topProducts: { productId: number; productName: string; clicks: number }[] = [];
  for (const pid of topProductIds) {
    const pRows = await db.select({ name: products.name }).from(products).where(eq(products.id, pid)).limit(1);
    topProducts.push({ productId: pid, productName: pRows[0]?.name ?? `SP #${pid}`, clicks: byProductMap[pid] });
  }

  return {
    totalClicks: clicks.length,
    todayClicks,
    weekClicks,
    totalLinks,
    topProducts,
    sourceBreakdown: Object.entries(bySourceMap).map(([source, count]) => ({ source, count })).sort((a, b) => b.count - a.count),
    byProduct: Object.entries(byProductMap).map(([productId, count]) => ({ productId: Number(productId), count })),
    bySource: Object.entries(bySourceMap).map(([source, count]) => ({ source, count })),
    byDay: Object.entries(byDayMap).map(([date, count]) => ({ date, count })).sort((a, b) => a.date.localeCompare(b.date)),
  };
}

export async function getAllAffiliateStats() {
  const db = await getDb();
  if (!db) return [];

  // Lấy tất cả click
  const clicks = await db.select().from(affiliateClicks);
  // Lấy tất cả nhân viên
  const staffList = await db.select({ id: staff.id, name: staff.name, affiliateCode: staff.affiliateCode }).from(staff);
  // Lấy doanh số theo staffId từ orders (direct assign)
  const staffOrders = await db.select({ staffId: orders.staffId, revenue: sql<number>`sum(total)`, orderCount: sql<number>`count(*)` }).from(orders).where(sql`staffId IS NOT NULL`).groupBy(orders.staffId);
  // Lấy doanh số từ referral (cookie bt_ref — cross-selling)
  const referralOrders = await db.select({
    staffId: orders.referredByStaffId,
    revenue: sql<number>`sum(total)`,
    orderCount: sql<number>`count(*)`,
    commission: sql<number>`sum(referredCommission)`,
  }).from(orders).where(sql`referredByStaffId IS NOT NULL`).groupBy(orders.referredByStaffId);

  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const staffMap: Record<number, { totalClicks: number; weekClicks: number; sourceBreakdown: Record<string, number> }> = {};
  for (const c of clicks) {
    if (!staffMap[c.staffId]) staffMap[c.staffId] = { totalClicks: 0, weekClicks: 0, sourceBreakdown: {} };
    staffMap[c.staffId].totalClicks++;
    if (c.createdAt && new Date(c.createdAt).getTime() >= weekAgo) staffMap[c.staffId].weekClicks++;
    const src = c.source ?? 'direct';
    staffMap[c.staffId].sourceBreakdown[src] = (staffMap[c.staffId].sourceBreakdown[src] ?? 0) + 1;
  }

  const staffOrderMap: Record<number, { revenue: number; orderCount: number }> = {};
  for (const o of staffOrders) {
    if (o.staffId) staffOrderMap[o.staffId] = { revenue: Number(o.revenue ?? 0), orderCount: Number(o.orderCount ?? 0) };
  }

  // Referral orders map (từ cookie bt_ref)
  const referralMap: Record<number, { revenue: number; orderCount: number; commission: number }> = {};
  for (const o of referralOrders) {
    if (o.staffId) referralMap[o.staffId] = {
      revenue: Number(o.revenue ?? 0),
      orderCount: Number(o.orderCount ?? 0),
      commission: Number(o.commission ?? 0),
    };
  }

  return staffList.map(s => ({
    staffId: s.id,
    staffName: s.name,
    affiliateCode: s.affiliateCode,
    totalClicks: staffMap[s.id]?.totalClicks ?? 0,
    weekClicks: staffMap[s.id]?.weekClicks ?? 0,
    // Doanh số trực tiếp (staffId)
    revenue: staffOrderMap[s.id]?.revenue ?? 0,
    orderCount: staffOrderMap[s.id]?.orderCount ?? 0,
    // Doanh số từ referral link (cookie bt_ref — cross-selling)
    referralRevenue: referralMap[s.id]?.revenue ?? 0,
    referralOrderCount: referralMap[s.id]?.orderCount ?? 0,
    referralCommission: referralMap[s.id]?.commission ?? 0,
    topSource: Object.entries(staffMap[s.id]?.sourceBreakdown ?? {}).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'direct',
  })).sort((a, b) => (b.totalClicks + b.referralOrderCount * 10) - (a.totalClicks + a.referralOrderCount * 10));
}

// ─── System Config ────────────────────────────────────────────────────────────
export async function getSystemConfig(key: string): Promise<string | null> {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(systemConfig).where(eq(systemConfig.key, key)).limit(1);
  return rows[0]?.value ?? null;
}

export async function setSystemConfig(key: string, value: string): Promise<void> {
  const db = await getDb();
  if (!db) return;
  await db.insert(systemConfig).values({ key, value })
    .onDuplicateKeyUpdate({ set: { value } });
}

// ─── Blog Posts ───────────────────────────────────────────────────────────────
export async function getBlogPosts({ page = 1, limit = 12, category }: { page?: number; limit?: number; category?: string } = {}) {
  const db = await getDb();
  if (!db) return { posts: [], total: 0 };
  const offset = (page - 1) * limit;
  // Use SQL NOW() to compare in DB timezone, avoiding Node.js UTC vs DB timezone mismatch
  const publishedFilter = sql`${posts.publishedAt} <= NOW()`;
  const baseWhere = category
    ? and(eq(posts.isPublished, true), eq(posts.category, category), publishedFilter)
    : and(eq(posts.isPublished, true), publishedFilter);
  const rows = await db.select().from(posts)
    .where(baseWhere)
    .orderBy(desc(posts.publishedAt))
    .limit(limit)
    .offset(offset);
  const countRows = await db.select({ count: sql<number>`count(*)` }).from(posts).where(baseWhere);
  return { posts: rows, total: Number(countRows[0]?.count ?? 0) };
}

export async function getBlogPostBySlug(slug: string) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(posts).where(eq(posts.slug, slug)).limit(1);
  return rows[0] ?? null;
}

export async function getAdminBlogPosts({ page = 1, limit = 20 }: { page?: number; limit?: number } = {}) {
  const db = await getDb();
  if (!db) return { posts: [], total: 0 };
  const offset = (page - 1) * limit;
  const rows = await db.select().from(posts).orderBy(desc(posts.createdAt)).limit(limit).offset(offset);
  const countRows = await db.select({ count: sql<number>`count(*)` }).from(posts);
  return { posts: rows, total: Number(countRows[0]?.count ?? 0) };
}

export async function createBlogPost(data: {
  title: string; slug: string; content?: string; excerpt?: string;
  thumbnail?: string; category?: string; authorId?: number;
  isPublished?: boolean; metaTitle?: string; metaDescription?: string;
  publishedAt?: Date;
}) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  const result = await db.insert(posts).values({
    title: data.title,
    slug: data.slug,
    content: data.content ?? null,
    excerpt: data.excerpt ?? null,
    thumbnail: data.thumbnail ?? null,
    category: data.category ?? "blog",
    authorId: data.authorId ?? null,
    isPublished: data.isPublished ?? false,
    metaTitle: data.metaTitle ?? null,
    metaDescription: data.metaDescription ?? null,
    publishedAt: data.publishedAt ?? null,
  });
  return result;
}

export async function updateBlogPost(id: number, data: Partial<{
  title: string; slug: string; content: string; excerpt: string;
  thumbnail: string; category: string; isPublished: boolean;
  metaTitle: string; metaDescription: string; publishedAt: Date;
}>) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.update(posts).set(data).where(eq(posts.id, id));
}

export async function deleteBlogPost(id: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(posts).where(eq(posts.id, id));
}

export async function getBlogPostById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(posts).where(eq(posts.id, id)).limit(1);
  return rows[0] ?? null;
}

// ─── Post Products (tag sản phẩm vào bài viết) ────────────────────────────────
export async function getPostProducts(postId: number) {
  const db = await getDb();
  if (!db) return [];
  const rows = await db.select({
    id: postProducts.id,
    postId: postProducts.postId,
    productId: postProducts.productId,
    productName: products.name,
    productSlug: products.slug,
    productPrice: products.price,
  })
    .from(postProducts)
    .innerJoin(products, eq(postProducts.productId, products.id))
    .where(eq(postProducts.postId, postId));
  return rows;
}

export async function getProductPosts(productId: number) {
  const db = await getDb();
  if (!db) return [];
  const publishedFilter = sql`${posts.publishedAt} <= NOW()`;
  const rows = await db.select({
    id: posts.id,
    title: posts.title,
    slug: posts.slug,
    excerpt: posts.excerpt,
    thumbnail: posts.thumbnail,
    category: posts.category,
    publishedAt: posts.publishedAt,
  })
    .from(postProducts)
    .innerJoin(posts, eq(postProducts.postId, posts.id))
    .where(and(eq(postProducts.productId, productId), eq(posts.isPublished, true), publishedFilter))
    .orderBy(desc(posts.publishedAt));
  return rows;
}

export async function addPostProduct(postId: number, productId: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.insert(postProducts).values({ postId, productId }).onDuplicateKeyUpdate({ set: { postId } });
}

export async function removePostProduct(postId: number, productId: number) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  await db.delete(postProducts).where(and(eq(postProducts.postId, postId), eq(postProducts.productId, productId)));
}

export async function setPostProducts(postId: number, productIds: number[]) {
  const db = await getDb();
  if (!db) throw new Error("DB not available");
  // Remove all existing, then insert new
  await db.delete(postProducts).where(eq(postProducts.postId, postId));
  if (productIds.length > 0) {
    await db.insert(postProducts).values(productIds.map((pid) => ({ postId, productId: pid })));
  }
}

export async function getBlogCategories() {
  const db = await getDb();
  if (!db) return [];
  const publishedFilter = sql`${posts.publishedAt} <= NOW()`;
  const rows = await db.selectDistinct({ category: posts.category })
    .from(posts)
    .where(and(eq(posts.isPublished, true), publishedFilter));
  return rows.map((r) => r.category).filter(Boolean) as string[];
}
