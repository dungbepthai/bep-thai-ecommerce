import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  decimal,
  boolean,
  json,
  bigint,
} from "drizzle-orm/mysql-core";

// ─── Users ────────────────────────────────────────────────────────────────────
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Brands ───────────────────────────────────────────────────────────────────
export const brands = mysqlTable("brands", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  logo: text("logo"),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Brand = typeof brands.$inferSelect;

// ─── Categories ───────────────────────────────────────────────────────────────
export const categories = mysqlTable("categories", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  parentId: int("parentId"),
  image: text("image"),
  description: text("description"),
  sortOrder: int("sortOrder").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Category = typeof categories.$inferSelect;

// ─── Tags ─────────────────────────────────────────────────────────────────────
export const tags = mysqlTable("tags", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Tag = typeof tags.$inferSelect;

// ─── Products ─────────────────────────────────────────────────────────────────
export const products = mysqlTable("products", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 500 }).notNull(),
  slug: varchar("slug", { length: 500 }).notNull().unique(),
  sku: varchar("sku", { length: 100 }),
  brandId: int("brandId"),
  categoryId: int("categoryId"),
  shortDescription: text("shortDescription"),
  description: text("description"),
  price: decimal("price", { precision: 15, scale: 0 }).notNull(),
  originalPrice: decimal("originalPrice", { precision: 15, scale: 0 }),
  costPrice: decimal("costPrice", { precision: 15, scale: 0 }),
  stock: int("stock").default(0).notNull(),
  soldCount: int("soldCount").default(0).notNull(),
  rating: decimal("rating", { precision: 3, scale: 1 }).default("0.0"),
  reviewCount: int("reviewCount").default(0).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  isFeatured: boolean("isFeatured").default(false).notNull(),
  isNew: boolean("isNew").default(false).notNull(),
  weight: decimal("weight", { precision: 8, scale: 2 }),
  metaTitle: varchar("metaTitle", { length: 255 }),
  metaDescription: text("metaDescription"),
  tags: json("tags").$type<string[]>().default([]),
  attributes: json("attributes").$type<Record<string, string>>().default({}),
  videoUrls: json("video_urls").$type<string[]>().default([]),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Product = typeof products.$inferSelect;
export type InsertProduct = typeof products.$inferInsert;

// ─── Product Images ───────────────────────────────────────────────────────────
export const productImages = mysqlTable("product_images", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("productId").notNull(),
  url: text("url").notNull(),
  altText: varchar("altText", { length: 255 }),
  sortOrder: int("sortOrder").default(0),
  isPrimary: int("is_primary").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ProductImage = typeof productImages.$inferSelect;

// ─── Product Reviews ──────────────────────────────────────────────────────────
export const productReviews = mysqlTable("product_reviews", {
  id: int("id").autoincrement().primaryKey(),
  productId: int("productId").notNull(),
  customerId: int("customerId"),
  customerName: varchar("customerName", { length: 255 }).notNull(),
  rating: int("rating").notNull(),
  comment: text("comment"),
  images: json("images").$type<string[]>().default([]),
  isVerified: boolean("isVerified").default(false),
  isApproved: boolean("isApproved").default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ProductReview = typeof productReviews.$inferSelect;

// ─── Customers ────────────────────────────────────────────────────────────────
export const customers = mysqlTable("customers", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 320 }),
  address: text("address"),
  city: varchar("city", { length: 100 }),
  district: varchar("district", { length: 100 }),
  ward: varchar("ward", { length: 100 }),
  totalOrders: int("totalOrders").default(0).notNull(),
  totalSpent: decimal("totalSpent", { precision: 15, scale: 0 }).default("0"),
  source: varchar("source", { length: 100 }),
  notes: text("notes"),
  passwordHash: varchar("password_hash", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = typeof customers.$inferInsert;

// ─── Vouchers ─────────────────────────────────────────────────────────────────
export const vouchers = mysqlTable("vouchers", {
  id: int("id").autoincrement().primaryKey(),
  code: varchar("code", { length: 50 }).notNull().unique(),
  type: mysqlEnum("type", ["discount_percent", "discount_amount", "free_shipping"]).notNull(),
  value: decimal("value", { precision: 10, scale: 0 }).notNull(),
  minOrderAmount: decimal("minOrderAmount", { precision: 15, scale: 0 }).default("0"),
  maxDiscount: decimal("maxDiscount", { precision: 15, scale: 0 }),
  usageLimit: int("usageLimit"),
  usedCount: int("usedCount").default(0).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  startDate: timestamp("startDate"),
  endDate: timestamp("endDate"),
    description: text("description"),
  productIds: json("productIds").$type<number[]>().default([]),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type Voucher = typeof vouchers.$inferSelect;

// ─── Flash Sales ──────────────────────────────────────────────────────────────
export const flashSales = mysqlTable("flash_sales", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  type: mysqlEnum("type", ["flash_sale", "mega_sale"]).default("flash_sale").notNull(),
  discountPercent: int("discountPercent").notNull(),
  startDate: timestamp("startDate").notNull(),
  endDate: timestamp("endDate").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  productIds: json("productIds").$type<number[]>().default([]),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FlashSale = typeof flashSales.$inferSelect;

// ─── Orders ───────────────────────────────────────────────────────────────────
export const orders = mysqlTable("orders", {
  id: int("id").autoincrement().primaryKey(),
  orderCode: varchar("orderCode", { length: 50 }).notNull().unique(),
  customerId: int("customerId"),
  customerName: varchar("customerName", { length: 255 }).notNull(),
  customerPhone: varchar("customerPhone", { length: 20 }).notNull(),
  customerEmail: varchar("customerEmail", { length: 320 }),
  shippingAddress: text("shippingAddress").notNull(),
  shippingCity: varchar("shippingCity", { length: 100 }),
  shippingDistrict: varchar("shippingDistrict", { length: 100 }),
  shippingWard: varchar("shippingWard", { length: 100 }),
  subtotal: decimal("subtotal", { precision: 15, scale: 0 }).notNull(),
  shippingFee: decimal("shippingFee", { precision: 10, scale: 0 }).default("0"),
  discount: decimal("discount", { precision: 15, scale: 0 }).default("0"),
  total: decimal("total", { precision: 15, scale: 0 }).notNull(),
  voucherCode: varchar("voucherCode", { length: 50 }),
  paymentMethod: mysqlEnum("paymentMethod", ["vnpay", "momo", "credit_card", "installment", "cod", "bank_transfer"]).default("cod").notNull(),
  paymentStatus: mysqlEnum("paymentStatus", ["pending", "paid", "failed", "refunded"]).default("pending").notNull(),
  orderStatus: mysqlEnum("orderStatus", ["pending", "confirmed", "processing", "shipping", "delivered", "cancelled", "returned"]).default("pending").notNull(),
  source: varchar("source", { length: 100 }).default("website"),
  staffId: int("staffId"),
  affiliateCode: varchar("affiliateCode", { length: 50 }),
  referredByStaffId: int("referredByStaffId"),
  referredCommission: decimal("referredCommission", { precision: 15, scale: 0 }).default("0"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

// ─── Order Items ──────────────────────────────────────────────────────────────
export const orderItems = mysqlTable("order_items", {
  id: int("id").autoincrement().primaryKey(),
  orderId: int("orderId").notNull(),
  productId: int("productId").notNull(),
  productName: varchar("productName", { length: 500 }).notNull(),
  productImage: text("productImage"),
  quantity: int("quantity").notNull(),
  price: decimal("price", { precision: 15, scale: 0 }).notNull(),
  originalPrice: decimal("originalPrice", { precision: 15, scale: 0 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type OrderItem = typeof orderItems.$inferSelect;

// ─── Staff / Affiliates ───────────────────────────────────────────────────────
export const staff = mysqlTable("staff", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 20 }),
  email: varchar("email", { length: 320 }),
  username: varchar("username", { length: 100 }).unique(),
  passwordHash: varchar("passwordHash", { length: 255 }),
  affiliateCode: varchar("affiliateCode", { length: 50 }).notNull().unique(),
  avatarUrl: text("avatar_url"),
  totalOrders: int("totalOrders").default(0).notNull(),
  totalRevenue: decimal("totalRevenue", { precision: 15, scale: 0 }).default("0"),
  commission: decimal("commission", { precision: 5, scale: 2 }).default("5.00"),
  isActive: boolean("isActive").default(true).notNull(),
  // CRM: vai trò dùng để phân quyền màn hình CRM (sale chỉ thấy khách của mình,
  // quản lý thấy toàn đội, CEO thấy dashboard tổng)
  crmRole: mysqlEnum("crmRole", ["sale", "quan_ly", "ceo"]).default("sale").notNull(),
  crmMinThreshold: decimal("crmMinThreshold", { precision: 15, scale: 0 }),
  crmTargetThreshold: decimal("crmTargetThreshold", { precision: 15, scale: 0 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Staff = typeof staff.$inferSelect;

// ─── Blog Posts ───────────────────────────────────────────────────────────────
export const posts = mysqlTable("posts", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 500 }).notNull(),
  slug: varchar("slug", { length: 500 }).notNull().unique(),
  excerpt: text("excerpt"),
  content: text("content"),
  thumbnail: text("thumbnail"),
  category: varchar("category", { length: 100 }).default("blog"),
  authorId: int("authorId"),
  isPublished: boolean("isPublished").default(false),
  metaTitle: varchar("metaTitle", { length: 255 }),
  metaDescription: text("metaDescription"),
  publishedAt: timestamp("publishedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Post = typeof posts.$inferSelect;

// ─── Post Products (tag sản phẩm vào bài viết) ────────────────────────────────
export const postProducts = mysqlTable("post_products", {
  id: int("id").autoincrement().primaryKey(),
  postId: int("post_id").notNull(),
  productId: int("product_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export type PostProduct = typeof postProducts.$inferSelect;

// ─── Pixel Settings ───────────────────────────────────────────────────────────
export const pixelSettings = mysqlTable("pixel_settings", {
  id: int("id").autoincrement().primaryKey(),
  platform: mysqlEnum("platform", ["tiktok", "facebook", "google_ads"]).notNull().unique(),
  pixelId: varchar("pixelId", { length: 255 }),
  accessToken: text("accessToken"),
  isActive: boolean("isActive").default(false).notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PixelSetting = typeof pixelSettings.$inferSelect;

// ─── Google Sheets Sync ───────────────────────────────────────────────────────
export const sheetsSyncConfig = mysqlTable("sheets_sync_config", {
  id: int("id").autoincrement().primaryKey(),
  sheetId: varchar("sheetId", { length: 255 }),
  serviceAccountJson: text("serviceAccountJson"),
  syncOrders: boolean("syncOrders").default(true),
  syncCustomers: boolean("syncCustomers").default(true),
  syncProducts: boolean("syncProducts").default(true),
  lastSyncAt: timestamp("lastSyncAt"),
  isActive: boolean("isActive").default(false),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SheetsSyncConfig = typeof sheetsSyncConfig.$inferSelect;

// ─── Cart (session-based, stored server-side) ─────────────────────────────────
export const cartItems = mysqlTable("cart_items", {
  id: int("id").autoincrement().primaryKey(),
  sessionId: varchar("sessionId", { length: 128 }).notNull(),
  productId: int("productId").notNull(),
  quantity: int("quantity").notNull().default(1),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CartItem = typeof cartItems.$inferSelect;

// ─── Admin Accounts (đăng nhập username/password) ────────────────────────────
export const adminAccounts = mysqlTable("admin_accounts", {
  id: int("id").autoincrement().primaryKey(),
  username: varchar("username", { length: 100 }).notNull().unique(),
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  fullName: varchar("fullName", { length: 200 }).notNull().default("Admin"),
  isActive: boolean("isActive").notNull().default(true),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type AdminAccount = typeof adminAccounts.$inferSelect;

// ─── Affiliate Links ────────────────────────────────────────────────────────────────────────────────────
export const affiliateLinks = mysqlTable("affiliate_links", {
  id: int("id").autoincrement().primaryKey(),
  staffId: int("staffId").notNull(),
  productId: int("productId").notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(), // unique short code
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type AffiliateLink = typeof affiliateLinks.$inferSelect;

// ─── Affiliate Clicks ───────────────────────────────────────────────────────────────────────────────────
export const affiliateClicks = mysqlTable("affiliate_clicks", {
  id: int("id").autoincrement().primaryKey(),
  staffId: int("staffId").notNull(),
  productId: int("productId").notNull(),
  affiliateLinkId: int("affiliateLinkId"),
  visitorIp: varchar("visitorIp", { length: 64 }),
  userAgent: text("userAgent"),
  referer: varchar("referer", { length: 500 }), // nguon traffic
  source: varchar("source", { length: 100 }), // facebook, tiktok, direct, ...
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type AffiliateClick = typeof affiliateClicks.$inferSelect;

// ─── System Config (key-value store) ──────────────────────────────────────────────────────────────
export const systemConfig = mysqlTable("system_config", {
  key: varchar("key", { length: 100 }).primaryKey(),
  value: text("value"),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type SystemConfig = typeof systemConfig.$inferSelect;

// ─── CRM: Khách hàng (leads) ───────────────────────────────────────────────────
// Đây là "khách đang chăm" (Zalo, gọi điện...) — khác với bảng `customers` (khách đã từng đặt đơn trên web)
export const crmLeads = mysqlTable("crm_leads", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull().unique(),
  source: mysqlEnum("source", ["ads", "personal_channel", "returning_customer"]).notNull(),
  assignedStaffId: int("assignedStaffId").notNull(),
  status: mysqlEnum("status", ["moi", "dang_cham", "da_bao_gia", "chot", "khong_chot", "dai_han"])
    .default("moi")
    .notNull(),
  orderValue: decimal("orderValue", { precision: 15, scale: 0 }),
  nextFollowUpAt: timestamp("nextFollowUpAt"),
  lastInteractionAt: timestamp("lastInteractionAt"),
  closedAt: timestamp("closedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type CrmLead = typeof crmLeads.$inferSelect;
export type InsertCrmLead = typeof crmLeads.$inferInsert;

// ─── CRM: Lịch sử tương tác ────────────────────────────────────────────────────
export const crmInteractions = mysqlTable("crm_interactions", {
  id: int("id").autoincrement().primaryKey(),
  leadId: int("leadId").notNull(),
  staffId: int("staffId").notNull(),
  type: mysqlEnum("type", ["nhan_tin", "goi_dien", "gap_truc_tiep"]).default("nhan_tin").notNull(),
  content: text("content"),
  statusBefore: varchar("statusBefore", { length: 30 }),
  statusAfter: varchar("statusAfter", { length: 30 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type CrmInteraction = typeof crmInteractions.$inferSelect;
export type InsertCrmInteraction = typeof crmInteractions.$inferInsert;

// ─── CRM: Câu mẫu ghi chú nhanh ────────────────────────────────────────────────
export const crmQuickReplies = mysqlTable("crm_quick_replies", {
  id: int("id").autoincrement().primaryKey(),
  content: varchar("content", { length: 255 }).notNull(),
  sortOrder: int("sortOrder").default(0).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type CrmQuickReply = typeof crmQuickReplies.$inferSelect;
