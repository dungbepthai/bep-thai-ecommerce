import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import * as db from "./db";
import { notifyOwner } from "./_core/notification";
import { trackTikTokEvent } from "./tiktok-events";
import bcrypt from "bcryptjs";

// Admin guard
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN", message: "Chỉ admin mới có quyền truy cập" });
  return next({ ctx });
});

// CRM: xác thực nhân viên gọi API có đúng vai trò quản lý/CEO không (theo staffId nhân viên đã đăng nhập)
async function assertCrmManager(staffId: number) {
  const s = await db.getStaffById(staffId);
  if (!s || !s.isActive || (s.crmRole !== "quan_ly" && s.crmRole !== "ceo")) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Chỉ quản lý mới có quyền truy cập" });
  }
  return s;
}

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ─── Products ───────────────────────────────────────────────────────────────
  products: router({
    list: publicProcedure
      .input(z.object({
        categoryId: z.number().optional(),
        brandId: z.number().optional(),
        search: z.string().optional(),
        sort: z.enum(["featured", "bestseller", "newest", "price_asc", "price_desc"]).optional(),
        limit: z.number().min(1).max(100).optional(),
        offset: z.number().optional(),
      }).optional())
      .query(({ input }) => db.getProducts({ ...input, isActive: true })),

    bySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const product = await db.getProductBySlug(input.slug);
        if (!product) throw new TRPCError({ code: "NOT_FOUND" });
        const [images, reviews] = await Promise.all([
          db.getProductImages(product.id),
          db.getProductReviews(product.id),
        ]);
        return { product, images, reviews };
      }),

    byId: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const product = await db.getProductById(input.id);
        if (!product) throw new TRPCError({ code: "NOT_FOUND" });
        const [images, reviews] = await Promise.all([
          db.getProductImages(product.id),
          db.getProductReviews(product.id),
        ]);
        return { product, images, reviews };
      }),

    // Admin CRUD
    adminList: adminProcedure
      .input(z.object({
        search: z.string().optional(),
        categoryId: z.number().optional(),
        brandId: z.number().optional(),
        limit: z.number().optional(),
        offset: z.number().optional(),
      }).optional())
      .query(({ input }) => db.getProducts({ ...input })),

    create: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        slug: z.string().min(1),
        sku: z.string().optional(),
        brandId: z.number().optional(),
        categoryId: z.number().optional(),
        shortDescription: z.string().optional(),
        description: z.string().optional(),
        price: z.number().positive(),
        originalPrice: z.number().optional(),
        costPrice: z.number().optional(),
        stock: z.number().default(0),
        isActive: z.boolean().default(true),
        isFeatured: z.boolean().default(false),
        isNew: z.boolean().default(false),
        attributes: z.record(z.string(), z.string()).optional(),
      }))
      .mutation(({ input }) => db.createProduct(input)),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().optional(),
        slug: z.string().optional(),
        price: z.number().optional(),
        originalPrice: z.number().optional(),
        stock: z.number().optional(),
        isActive: z.boolean().optional(),
        isFeatured: z.boolean().optional(),
        isNew: z.boolean().optional(),
        shortDescription: z.string().optional(),
        description: z.string().optional(),
        categoryId: z.number().optional(),
        brandId: z.number().optional(),
        attributes: z.record(z.string(), z.string()).optional(),
        videoUrls: z.array(z.string()).optional(),
      }))
      .mutation(({ input: { id, ...data } }) => db.updateProduct(id, data)),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => db.deleteProduct(input.id)),

    // Upload ảnh sản phẩm (base64) lên S3
    uploadImage: adminProcedure
      .input(z.object({
        productId: z.number(),
        base64: z.string().min(1),
        mimeType: z.string().default("image/jpeg"),
        filename: z.string().default("product.jpg"),
      }))
      .mutation(async ({ input }) => {
        const { storagePut } = await import('./storage');
        const buf = Buffer.from(input.base64, 'base64');
        const ext = input.filename.split('.').pop() ?? 'jpg';
        const key = `products/${input.productId}/${Date.now()}.${ext}`;
        const { url } = await storagePut(key, buf, input.mimeType);
        return { url };
      }),

    // Lưu danh sách ảnh cho sản phẩm
    setImages: adminProcedure
      .input(z.object({
        productId: z.number(),
        images: z.array(z.object({ url: z.string(), altText: z.string().optional() })),
      }))
      .mutation(({ input }) => db.setProductImages(input.productId, input.images)),
  }),

  // ─── Brands & Categories ────────────────────────────────────────────────────
  brands: router({
    list: publicProcedure.query(() => db.getBrands()),
    create: adminProcedure
      .input(z.object({ name: z.string(), slug: z.string(), description: z.string().optional() }))
      .mutation(({ input }) => db.createBrand(input)),
  }),

  categories: router({
    list: publicProcedure.query(() => db.getCategories()),
    create: adminProcedure
      .input(z.object({ name: z.string(), slug: z.string(), description: z.string().optional(), sortOrder: z.number().optional() }))
      .mutation(({ input }) => db.createCategory(input)),
  }),

  // ─── Cart ───────────────────────────────────────────────────────────────────
  cart: router({
    get: publicProcedure
      .input(z.object({ sessionId: z.string() }))
      .query(async ({ input }) => {
        const items = await db.getCartItems(input.sessionId);
        const productIds = items.map((i) => i.productId);
        if (productIds.length === 0) return [];
        const productList = await Promise.all(productIds.map((id) => db.getProductById(id)));
        const productMap = Object.fromEntries(productList.filter(Boolean).map((p) => [p!.id, p!]));
        const imageMap: Record<number, string> = {};
        for (const id of productIds) {
          const imgs = await db.getProductImages(id);
          if (imgs[0]) imageMap[id] = imgs[0].url;
        }
        return items.map((item) => ({
          ...item,
          product: productMap[item.productId],
          image: imageMap[item.productId],
        }));
      }),

    upsert: publicProcedure
      .input(z.object({ sessionId: z.string(), productId: z.number(), quantity: z.number().min(0) }))
      .mutation(async ({ input }) => {
        if (input.quantity === 0) {
          return db.removeCartItem(input.sessionId, input.productId);
        }
        return db.upsertCartItem(input.sessionId, input.productId, input.quantity);
      }),

    remove: publicProcedure
      .input(z.object({ sessionId: z.string(), productId: z.number() }))
      .mutation(({ input }) => db.removeCartItem(input.sessionId, input.productId)),

    clear: publicProcedure
      .input(z.object({ sessionId: z.string() }))
      .mutation(({ input }) => db.clearCart(input.sessionId)),
  }),

  // ─── Vouchers ───────────────────────────────────────────────────────────────
  vouchers: router({
    check: publicProcedure
      .input(z.object({ code: z.string() }))
      .query(({ input }) => db.getVoucherByCode(input.code)),

    adminList: adminProcedure.query(() => db.getVouchers()),

    create: adminProcedure
      .input(z.object({
        code: z.string(),
        type: z.enum(["discount_percent", "discount_amount", "free_shipping"]),
        value: z.number(),
        minOrderAmount: z.number().optional(),
        maxDiscount: z.number().optional(),
        usageLimit: z.number().optional(),
        description: z.string().optional(),
        productIds: z.array(z.number()).optional(),
      }))
      .mutation(async ({ input }) => {
        const d = await db.getDb();
        if (!d) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const { vouchers: vouchersTable } = await import("../drizzle/schema.js");
                return d.insert(vouchersTable).values(input as any);
      }),
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        code: z.string().optional(),
        type: z.enum(["discount_percent", "discount_amount", "free_shipping"]).optional(),
        value: z.number().optional(),
        minOrderAmount: z.number().optional(),
        maxDiscount: z.number().optional(),
        usageLimit: z.number().optional(),
        description: z.string().optional(),
        isActive: z.boolean().optional(),
        productIds: z.array(z.number()).optional(),
      }))
      .mutation(async ({ input }) => {
        const d = await db.getDb();
        if (!d) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const { vouchers: vouchersTable } = await import("../drizzle/schema.js");
        const { id, ...rest } = input;
        return d.update(vouchersTable).set(rest as any).where((await import("drizzle-orm")).eq(vouchersTable.id, id));
      }),
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const d = await db.getDb();
        if (!d) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const { vouchers: vouchersTable } = await import("../drizzle/schema.js");
        return d.delete(vouchersTable).where((await import("drizzle-orm")).eq(vouchersTable.id, input.id));
      }),
    toggleActive: adminProcedure
      .input(z.object({ id: z.number(), isActive: z.boolean() }))
      .mutation(async ({ input }) => {
        const d = await db.getDb();
        if (!d) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const { vouchers: vouchersTable } = await import("../drizzle/schema.js");
        return d.update(vouchersTable).set({ isActive: input.isActive }).where((await import("drizzle-orm")).eq(vouchersTable.id, input.id));
      }),
  }),
  // ─── Flash Sales ────────────────────────────────────────────────────────────
  flashSales: router({
    active: publicProcedure.query(() => db.getActiveFlashSales()),
    adminList: adminProcedure.query(() => db.getFlashSales()),
    create: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        type: z.enum(["flash_sale", "mega_sale"]).default("flash_sale"),
        discountPercent: z.number().min(1).max(99),
        startDate: z.string(),
        endDate: z.string(),
        isActive: z.boolean().default(true),
        productIds: z.array(z.number()).default([]),
      }))
      .mutation(async ({ input }) => {
        return db.createFlashSale({
          ...input,
          startDate: new Date(input.startDate),
          endDate: new Date(input.endDate),
        });
      }),
    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        type: z.enum(["flash_sale", "mega_sale"]).optional(),
        discountPercent: z.number().min(1).max(99).optional(),
        startDate: z.string().optional(),
        endDate: z.string().optional(),
        isActive: z.boolean().optional(),
        productIds: z.array(z.number()).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, startDate, endDate, ...rest } = input;
        return db.updateFlashSale(id, {
          ...rest,
          ...(startDate ? { startDate: new Date(startDate) } : {}),
          ...(endDate ? { endDate: new Date(endDate) } : {}),
        });
      }),
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => db.deleteFlashSale(input.id)),
  }),

  // ─── Orders ─────────────────────────────────────────────────────────────────
  orders: router({
    create: publicProcedure
      .input(z.object({
        customerName: z.string().min(1),
        customerPhone: z.string().min(10),
        customerEmail: z.union([z.string().email(), z.literal("")]).optional(),
        shippingAddress: z.string().min(1),
        shippingCity: z.string().optional(),
        shippingDistrict: z.string().optional(),
        shippingWard: z.string().optional(),
        subtotal: z.number().positive(),
        shippingFee: z.number().default(0),
        discount: z.number().default(0),
        total: z.number().positive(),
        voucherCode: z.string().optional(),
        paymentMethod: z.enum(["vnpay", "momo", "credit_card", "installment", "cod", "bank_transfer"]),
        source: z.string().optional(),
        affiliateCode: z.string().optional(),
        notes: z.string().optional(),
        referredByStaffId: z.number().optional(), // Từ cookie bt_ref (frontend gửi lên)
        items: z.array(z.object({
          productId: z.number(),
          productName: z.string(),
          productImage: z.string().optional(),
          quantity: z.number().positive(),
          price: z.number().positive(),
          originalPrice: z.number().optional(),
        })),
      }))
      .mutation(async ({ ctx, input }) => {
        const { items, ...orderData } = input;

        // Quy tắc 2: Cross-selling — tính hoa hồng trên toàn bộ giỏ hàng
        // Quy tắc 3: Affiliate > Ads — nếu có referredByStaffId thì không ghi đè bởi source ads
        let referredByStaffId = orderData.referredByStaffId;
        let referredCommission = 0;
        if (referredByStaffId) {
          const staffRow = await db.getStaffById(referredByStaffId).catch(() => null);
          const commissionRate = staffRow?.commission ? Number(staffRow.commission) / 100 : 0.05;
          referredCommission = Math.round(orderData.total * commissionRate);
        }

        const order = await db.createOrder(
          { ...orderData, referredByStaffId, referredCommission },
          items
        );
        // Notify owner
        await notifyOwner({
          title: `🛒 Đơn hàng mới: ${order?.orderCode}`,
          content: `Khách hàng: ${orderData.customerName} (${orderData.customerPhone})\nTổng tiền: ${orderData.total.toLocaleString("vi-VN")}đ\nPhương thức: ${orderData.paymentMethod.toUpperCase()}`,
        }).catch(() => {});
        // TikTok Events API: PlaceAnOrder
        trackTikTokEvent(db, {
          event: "PlaceAnOrder",
          eventId: `order_${order?.id ?? Date.now()}`,
          userPhone: orderData.customerPhone,
          value: orderData.total,
          currency: "VND",
          contentId: items?.[0]?.productId?.toString(),
          pageUrl: orderData.source ?? "",
        }).catch(() => {});
        return order;
      }),

    byCode: publicProcedure
      .input(z.object({ code: z.string() }))
      .query(async ({ input }) => {
        const order = await db.getOrderByCode(input.code);
        if (!order) throw new TRPCError({ code: "NOT_FOUND" });
        const items = await db.getOrderItems(order.id);
        return { order, items };
      }),

    adminList: adminProcedure
      .input(z.object({
        status: z.string().optional(),
        search: z.string().optional(),
        limit: z.number().optional(),
        offset: z.number().optional(),
      }).optional())
      .query(({ input }) => db.getOrders(input ?? {})),

    updateStatus: adminProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["pending", "confirmed", "processing", "shipping", "delivered", "cancelled", "returned"]),
        paymentStatus: z.enum(["pending", "paid", "failed", "refunded"]).optional(),
      }))
      .mutation(async ({ input }) => {
        await db.updateOrderStatus(input.id, input.status, input.paymentStatus);
        const order = await db.getOrderById(input.id);
        await notifyOwner({
          title: `📦 Đơn hàng ${order?.orderCode} cập nhật trạng thái`,
          content: `Trạng thái mới: ${input.status}`,
        }).catch(() => {});
        return { success: true };
      }),

    // Admin xem chi tiết đơn hàng kèm items
    detail: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const order = await db.getOrderById(input.id);
        if (!order) throw new TRPCError({ code: "NOT_FOUND" });
        const items = await db.getOrderItems(input.id);
        return { order, items };
      }),
    // Khách hàng tra cứu đơn hàng theo số điện thoại
    byPhone: publicProcedure
      .input(z.object({ phone: z.string().min(9) }))
      .query(({ input }) => db.getOrdersByPhone(input.phone)),

    // Lấy thông tin đơn hàng theo ID (public, dùng cho trang thanh toán QR)
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const order = await db.getOrderById(input.id);
        if (!order) throw new TRPCError({ code: 'NOT_FOUND' });
        const items = await db.getOrderItems(input.id);
        return { order, items };
      }),
  }),

  // ─── Customers ──────────────────────────────────────────────────────────────
  // ─── Staff Auth ───────────────────────────────────────────────────────────
  staffAuth: router({
    // Đăng nhập bằng số điện thoại + mã affiliate
    login: publicProcedure
      .input(z.object({
        phone: z.string().min(9).max(15),
        affiliateCode: z.string().min(3),
      }))
      .mutation(async ({ input, ctx }) => {
        const staffRow = await db.getStaffByPhoneAndCode(input.phone.replace(/\D/g,''), input.affiliateCode.toUpperCase());
        if (!staffRow) throw new TRPCError({ code: "UNAUTHORIZED", message: "Số điện thoại hoặc mã nhân viên không đúng" });
        if (!staffRow.isActive) throw new TRPCError({ code: "FORBIDDEN", message: "Tài khoản đã bị vô hiệu hóa" });
        const payload = { id: staffRow.id, name: staffRow.name, phone: staffRow.phone, affiliateCode: staffRow.affiliateCode, commission: staffRow.commission };
        ctx.res.cookie("bt_staff", JSON.stringify(payload), {
          httpOnly: false,
          maxAge: 60 * 60 * 24 * 30, // 30 ngày
          sameSite: "lax",
          path: "/",
        });
        return { success: true, staff: payload };
      }),

    // Đăng nhập bằng username + mật khẩu
    loginWithPassword: publicProcedure
      .input(z.object({
        username: z.string().min(1),
        password: z.string().min(1),
      }))
      .mutation(async ({ input, ctx }) => {
        const staffRow = await db.getStaffByUsername(input.username);
        if (!staffRow || !staffRow.passwordHash) throw new TRPCError({ code: "UNAUTHORIZED", message: "Tên đăng nhập hoặc mật khẩu không đúng" });
        if (!staffRow.isActive) throw new TRPCError({ code: "FORBIDDEN", message: "Tài khoản đã bị vô hiệu hóa" });
        const valid = await bcrypt.compare(input.password, staffRow.passwordHash);
        if (!valid) throw new TRPCError({ code: "UNAUTHORIZED", message: "Tên đăng nhập hoặc mật khẩu không đúng" });
        const payload = { id: staffRow.id, name: staffRow.name, phone: staffRow.phone, affiliateCode: staffRow.affiliateCode, commission: staffRow.commission, username: staffRow.username };
        ctx.res.cookie("bt_staff", JSON.stringify(payload), {
          httpOnly: false,
          maxAge: 60 * 60 * 24 * 30, // 30 ngày
          sameSite: "lax",
          path: "/",
        });
        return { success: true, staff: payload };
      }),

    logout: publicProcedure.mutation(({ ctx }) => {
      ctx.res.clearCookie("bt_staff", { path: "/" });
      return { success: true };
    }),

    myOrders: publicProcedure
      .input(z.object({ affiliateCode: z.string(), limit: z.number().optional(), offset: z.number().optional() }))
      .query(({ input }) => db.getOrdersByAffiliateCode(input.affiliateCode, input.limit ?? 50, input.offset ?? 0)),

    myStats: publicProcedure
      .input(z.object({ affiliateCode: z.string() }))
      .query(({ input }) => db.getStaffStatsByCode(input.affiliateCode)),

    // Nhân viên tự cập nhật thông tin cá nhân
    updateProfile: publicProcedure
      .input(z.object({
        staffId: z.number(),
        phone: z.string().optional(),
        email: z.string().email().optional().or(z.literal("")),
        currentPassword: z.string().optional(),
        newPassword: z.string().min(6).optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const staffRow = await db.getStaffById(input.staffId);
        if (!staffRow || !staffRow.isActive) throw new TRPCError({ code: "UNAUTHORIZED", message: "Không tìm thấy tài khoản" });

        // Nếu đổi mật khẩu, kiểm tra mật khẩu hiện tại
        let passwordHash: string | undefined;
        if (input.newPassword) {
          if (!staffRow.passwordHash) throw new TRPCError({ code: "BAD_REQUEST", message: "Tài khoản chưa có mật khẩu, liên hệ admin" });
          if (!input.currentPassword) throw new TRPCError({ code: "BAD_REQUEST", message: "Vui lòng nhập mật khẩu hiện tại" });
          const valid = await bcrypt.compare(input.currentPassword, staffRow.passwordHash);
          if (!valid) throw new TRPCError({ code: "UNAUTHORIZED", message: "Mật khẩu hiện tại không đúng" });
          passwordHash = await bcrypt.hash(input.newPassword, 10);
        }

        const updateData: any = {};
        if (input.phone !== undefined) updateData.phone = input.phone || null;
        if (input.email !== undefined) updateData.email = input.email || null;
        if (passwordHash) updateData.passwordHash = passwordHash;

        if (Object.keys(updateData).length > 0) {
          await db.updateStaffMember(input.staffId, updateData);
        }

        // Lấy lại thông tin mới để cập nhật cookie
        const updated = await db.getStaffById(input.staffId);
        if (!updated) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        const payload = {
          id: updated.id,
          name: updated.name,
          phone: updated.phone,
          email: updated.email,
          affiliateCode: updated.affiliateCode,
          commission: updated.commission,
          avatarUrl: updated.avatarUrl,
          username: updated.username,
        };
        ctx.res.cookie("bt_staff", JSON.stringify(payload), {
          httpOnly: false,
          maxAge: 60 * 60 * 24 * 30,
          sameSite: "lax",
          path: "/",
        });
        return { success: true, staff: payload };
      }),

    // Nhân viên tự upload ảnh đại diện
    uploadMyAvatar: publicProcedure
      .input(z.object({
        staffId: z.number(),
        base64: z.string().min(1),
        mimeType: z.string().default("image/jpeg"),
        filename: z.string().default("avatar.jpg"),
      }))
      .mutation(async ({ input, ctx }) => {
        const staffRow = await db.getStaffById(input.staffId);
        if (!staffRow || !staffRow.isActive) throw new TRPCError({ code: "UNAUTHORIZED" });
        const { storagePut } = await import('./storage');
        const buf = Buffer.from(input.base64, 'base64');
        const ext = input.filename.split('.').pop() ?? 'jpg';
        const key = `staff/${input.staffId}/avatar_${Date.now()}.${ext}`;
        const { url } = await storagePut(key, buf, input.mimeType);
        await db.updateStaffMember(input.staffId, { avatarUrl: url });
        // Cập nhật cookie
        const updated = await db.getStaffById(input.staffId);
        if (updated) {
          const payload = { id: updated.id, name: updated.name, phone: updated.phone, email: updated.email, affiliateCode: updated.affiliateCode, commission: updated.commission, avatarUrl: updated.avatarUrl, username: updated.username };
          ctx.res.cookie("bt_staff", JSON.stringify(payload), { httpOnly: false, maxAge: 60 * 60 * 24 * 30, sameSite: "lax", path: "/" });
        }
        return { url };
      }),
  }),

  // ─── Admin Auth (username + password) ─────────────────────────────────────
  adminAuth: router({
    login: publicProcedure
      .input(z.object({ username: z.string().min(1), password: z.string().min(1) }))
      .mutation(async ({ input, ctx }) => {
        const adminRow = await db.getAdminByUsername(input.username);
        if (!adminRow || !adminRow.isActive) throw new TRPCError({ code: "UNAUTHORIZED", message: "Tên đăng nhập hoặc mật khẩu không đúng" });
        const valid = await bcrypt.compare(input.password, adminRow.passwordHash);
        if (!valid) throw new TRPCError({ code: "UNAUTHORIZED", message: "Tên đăng nhập hoặc mật khẩu không đúng" });
        const payload = { id: adminRow.id, username: adminRow.username, fullName: adminRow.fullName, role: "admin" as const };
        ctx.res.cookie("bt_admin", JSON.stringify(payload), {
          httpOnly: false,
          maxAge: 60 * 60 * 24 * 30, // 30 ngày
          sameSite: "lax",
          path: "/",
        });
        return { success: true, admin: payload };
      }),

    logout: publicProcedure.mutation(({ ctx }) => {
      ctx.res.clearCookie("bt_admin", { path: "/" });
      return { success: true };
    }),

    me: publicProcedure.query(({ ctx }) => {
      const cookie = ctx.req.cookies?.["bt_admin"];
      if (!cookie) return null;
      try { return JSON.parse(cookie); } catch { return null; }
    }),

    // Admin quản lý tài khoản admin khác
    list: adminProcedure.query(() => db.listAdminAccounts()),

    create: adminProcedure
      .input(z.object({ username: z.string().min(3), password: z.string().min(6), fullName: z.string().min(1) }))
      .mutation(async ({ input }) => {
        const hash = await bcrypt.hash(input.password, 12);
        await db.createAdminAccount({ username: input.username, passwordHash: hash, fullName: input.fullName });
        return { success: true };
      }),

    changePassword: adminProcedure
      .input(z.object({ id: z.number(), newPassword: z.string().min(6) }))
      .mutation(async ({ input }) => {
        const hash = await bcrypt.hash(input.newPassword, 12);
        await db.updateAdminPassword(input.id, hash);
        return { success: true };
      }),
  }),

  // ─── Affiliate ────────────────────────────────────────────────────────────────────────────────────
  affiliate: router({
    // Lấy hoặc tạo link affiliate cho nhân viên + sản phẩm
    getLink: publicProcedure
      .input(z.object({ staffId: z.number(), productId: z.number() }))
      .mutation(async ({ input }) => {
        const slug = await db.getOrCreateAffiliateLink(input.staffId, input.productId);
        return { slug, url: `/ref/${slug}` };
      }),

    // Thống kê click của nhân viên
    myStats: publicProcedure
      .input(z.object({ staffId: z.number() }))
      .query(async ({ input }) => {
        return db.getAffiliateStats(input.staffId);
      }),

    // Admin: thống kê tất cả nhân viên
    allStats: adminProcedure.query(async () => {
      return db.getAllAffiliateStats();
    }),
  }),

  // ─── Customer Auth ─────────────────────────────────────────────────────────
  customerAuth: router({
    // Đăng ký / đăng nhập bằng số điện thoại + họ tên
    loginOrRegister: publicProcedure
      .input(z.object({
        phone: z.string().min(9).max(15),
        name: z.string().min(1).optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const existing = await db.getCustomerByPhone(input.phone);
        if (existing) {
          // Đã có tài khoản → đăng nhập
          ctx.res.cookie("bt_customer", JSON.stringify({ id: existing.id, name: existing.name, phone: existing.phone }), {
            httpOnly: false,
            maxAge: 60 * 60 * 24 * 30, // 30 ngày
            sameSite: "lax",
            path: "/",
          });
          return { success: true, customer: existing, isNew: false };
        }
        // Chưa có → tạo mới
        const newCustomer = await db.createCustomer({ name: input.name ?? "Khách hàng", phone: input.phone });
        ctx.res.cookie("bt_customer", JSON.stringify({ id: newCustomer.id, name: newCustomer.name, phone: newCustomer.phone }), {
          httpOnly: false,
          maxAge: 60 * 60 * 24 * 30,
          sameSite: "lax",
          path: "/",
        });
        return { success: true, customer: newCustomer, isNew: true };
      }),

    logout: publicProcedure.mutation(({ ctx }) => {
      ctx.res.clearCookie("bt_customer", { path: "/" });
      return { success: true };
    }),

    // Đặt mật khẩu cho tài khoản khách hàng
    setPassword: publicProcedure
      .input(z.object({ phone: z.string().min(9), password: z.string().min(6) }))
      .mutation(async ({ input }) => {
        const customer = await db.getCustomerByPhone(input.phone);
        if (!customer) throw new TRPCError({ code: "NOT_FOUND", message: "Không tìm thấy tài khoản" });
        const hash = await bcrypt.hash(input.password, 12);
        await db.updateCustomerPassword(customer.id, hash);
        return { success: true };
      }),
  }),

  // ─── Unified Login (cho tất cả roles) ────────────────────────────────────────
  unifiedAuth: router({
    login: publicProcedure
      .input(z.object({
        phone: z.string().min(1).max(50),
        password: z.string().min(1),
      }))
      .mutation(async ({ input, ctx }) => {
        const phone = input.phone.trim();
        const password = input.password;

        // 1. Kiểm tra admin (username = phone)
        const adminRow = await db.getAdminByUsername(phone);
        if (adminRow && adminRow.isActive) {
          const valid = await bcrypt.compare(password, adminRow.passwordHash);
          if (valid) {
            const payload = { id: adminRow.id, username: adminRow.username, fullName: adminRow.fullName, role: "admin" as const };
            ctx.res.cookie("bt_admin", JSON.stringify(payload), {
              httpOnly: false, maxAge: 60 * 60 * 24 * 30, sameSite: "lax", path: "/",
            });
            return { success: true, role: "admin" as const, redirectTo: "/admin", name: adminRow.fullName };
          }
        }

        // 2. Kiểm tra nhân viên (phone hoặc username = phone)
        const staffByPhone = await db.getStaffByPhoneAndCode(phone.replace(/\D/g, ''), '');
        // Tìm nhân viên theo phone trực tiếp
        const staffRow = await (async () => {
          // Thử tìm theo username trước
          const byUsername = await db.getStaffByUsername(phone);
          if (byUsername) return byUsername;
          // Thử tìm theo phone
          const dbConn = await db.getDb();
          if (!dbConn) return null;
          const { staff: staffTable } = await import('../drizzle/schema');
          const { eq } = await import('drizzle-orm');
          const rows = await dbConn.select().from(staffTable).where(eq(staffTable.phone, phone.replace(/\D/g, ''))).limit(1);
          return rows[0] ?? null;
        })();

        if (staffRow && staffRow.passwordHash && staffRow.isActive) {
          const valid = await bcrypt.compare(password, staffRow.passwordHash);
          if (valid) {
            const payload = { id: staffRow.id, name: staffRow.name, phone: staffRow.phone, affiliateCode: staffRow.affiliateCode, commission: staffRow.commission, username: staffRow.username };
            ctx.res.cookie("bt_staff", JSON.stringify(payload), {
              httpOnly: false, maxAge: 60 * 60 * 24 * 30, sameSite: "lax", path: "/",
            });
            return { success: true, role: "staff" as const, redirectTo: "/nhan-vien/portal", name: staffRow.name };
          }
        }

        // 3. Kiểm tra khách hàng (phone + password)
        const customerRow = await db.getCustomerByPhoneWithPassword(phone.replace(/\D/g, ''));
        if (customerRow && customerRow.passwordHash) {
          const valid = await bcrypt.compare(password, customerRow.passwordHash);
          if (valid) {
            const payload = { id: customerRow.id, name: customerRow.name, phone: customerRow.phone };
            ctx.res.cookie("bt_customer", JSON.stringify(payload), {
              httpOnly: false, maxAge: 60 * 60 * 24 * 30, sameSite: "lax", path: "/",
            });
            return { success: true, role: "customer" as const, redirectTo: "/", name: customerRow.name };
          }
        }

        throw new TRPCError({ code: "UNAUTHORIZED", message: "Số điện thoại hoặc mật khẩu không đúng" });
      }),
  }),

  customers: router({
    adminList: adminProcedure
      .input(z.object({ search: z.string().optional(), limit: z.number().optional(), offset: z.number().optional() }).optional())
      .query(({ input }) => db.getCustomers(input ?? {})),

    byId: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(({ input }) => db.getCustomerById(input.id)),
    // Lịch sử đơn hàng của khách theo số điện thoại
    orderHistory: adminProcedure
      .input(z.object({ phone: z.string() }))
      .query(({ input }) => db.getOrdersByPhone(input.phone)),
  }),

  // ─── Staff ──────────────────────────────────────────────────────────────────
  staff: router({
    list: adminProcedure.query(() => db.getAllStaff()),
    checkAffiliate: publicProcedure
      .input(z.object({ code: z.string() }))
      .query(({ input }) => db.getStaffByAffiliateCode(input.code)),

    // Public: lấy thông tin nhân viên theo ID (dùng cho nút chat Zalo + vai trò CRM)
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const s = await db.getStaffById(input.id);
        if (!s || !s.isActive) return null;
        // Chỉ trả về các trường công khai
        return {
          id: s.id,
          name: s.name,
          phone: s.phone ?? null,
          avatarUrl: s.avatarUrl ?? null,
          crmRole: s.crmRole,
        };
      }),

    // Admin CRUD
    create: adminProcedure
      .input(z.object({
        name: z.string().min(1),
        phone: z.string().optional(),
        email: z.string().email().optional().or(z.literal("")),
        username: z.string().min(3).optional(),
        password: z.string().min(6).optional(),
        affiliateCode: z.string().min(3),
        commission: z.number().min(0).max(100).optional(),
        crmRole: z.enum(["sale", "quan_ly", "ceo"]).optional(),
        crmMinThreshold: z.number().optional(),
        crmTargetThreshold: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { password, ...rest } = input;
        const passwordHash = password ? await bcrypt.hash(password, 10) : undefined;
        return db.createStaffMember({ ...rest, passwordHash });
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        name: z.string().min(1).optional(),
        phone: z.string().optional(),
        email: z.string().optional(),
        username: z.string().min(3).optional(),
        password: z.string().min(6).optional(),
        commission: z.number().min(0).max(100).optional(),
        isActive: z.boolean().optional(),
        avatarUrl: z.string().optional(),
        crmRole: z.enum(["sale", "quan_ly", "ceo"]).optional(),
        crmMinThreshold: z.number().optional(),
        crmTargetThreshold: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, password, ...rest } = input;
        const passwordHash = password ? await bcrypt.hash(password, 10) : undefined;
        return db.updateStaffMember(id, { ...rest, ...(passwordHash ? { passwordHash } : {}) });
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => db.deleteStaffMember(input.id)),

    uploadAvatar: adminProcedure
      .input(z.object({
        staffId: z.number(),
        base64: z.string().min(1),
        mimeType: z.string().default("image/jpeg"),
        filename: z.string().default("avatar.jpg"),
      }))
      .mutation(async ({ input }) => {
        const { storagePut } = await import('./storage');
        const buf = Buffer.from(input.base64, 'base64');
        const ext = input.filename.split('.').pop() ?? 'jpg';
        const key = `staff/${input.staffId}/avatar_${Date.now()}.${ext}`;
        const { url } = await storagePut(key, buf, input.mimeType);
        await db.updateStaffMember(input.staffId, { avatarUrl: url });
        return { url };
      }),
  }),

  // ─── Dashboard ──────────────────────────────────────────────────────────────
  dashboard: router({
    stats: adminProcedure.query(() => db.getDashboardStats()),
  }),

  // ─── Posts ──────────────────────────────────────────────────────────────────
  posts: router({
    list: publicProcedure
      .input(z.object({ limit: z.number().optional(), offset: z.number().optional() }).optional())
      .query(({ input }) => db.getPosts({ published: true, ...input })),
    adminList: adminProcedure
      .input(z.object({ limit: z.number().optional(), offset: z.number().optional() }).optional())
      .query(({ input }) => db.getPosts({ ...input })),
    bySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(({ input }) => db.getPostBySlug(input.slug)),
  }),

  // ─── Reviews ───────────────────────────────────────────────────────────────
  reviews: router({
    list: publicProcedure
      .input(z.object({ productId: z.number() }))
      .query(({ input }) => db.getProductReviews(input.productId)),
    adminList: adminProcedure
      .input(z.object({ status: z.enum(["pending","approved","rejected"]).optional() }).optional())
      .query(({ input }) => db.getAdminReviews(input ?? {})),
    updateStatus: adminProcedure
      .input(z.object({ id: z.number(), status: z.enum(["pending","approved","rejected"]) }))
      .mutation(async ({ input }) => {
        await db.updateReviewStatus(input.id, input.status);
        return { success: true };
      }),
    create: publicProcedure
      .input(z.object({
        productId: z.number(),
        rating: z.number().min(1).max(5),
        title: z.string().optional(),
        content: z.string().optional(),
        reviewerName: z.string().optional(),
        reviewerEmail: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const review = await db.createReview(input);
        await notifyOwner({
          title: "Đánh giá sản phẩm mới",
          content: `Sản phẩm #${input.productId} vừa nhận được đánh giá ${input.rating}⭐ từ ${input.reviewerName ?? "khách hàng"}.`,
        });
        return review;
      }),
    adminCreate: adminProcedure
      .input(z.object({
        productId: z.number(),
        customerName: z.string().min(1),
        rating: z.number().min(1).max(5),
        comment: z.string().optional(),
        images: z.array(z.string()).default([]),
        isVerified: z.boolean().default(true),
      }))
      .mutation(({ input }) => db.createReview({
        productId: input.productId,
        rating: input.rating,
        content: input.comment,
        reviewerName: input.customerName,
        images: input.images,
        isVerified: input.isVerified,
        isApproved: true,
      })),
    adminUpdate: adminProcedure
      .input(z.object({
        id: z.number(),
        customerName: z.string().min(1),
        rating: z.number().min(1).max(5),
        comment: z.string().optional(),
        images: z.array(z.string()).default([]),
        isVerified: z.boolean().default(true),
      }))
      .mutation(({ input }) => db.adminUpdateReview(input)),
    adminDelete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(({ input }) => db.adminDeleteReview(input.id)),
    uploadImage: adminProcedure
      .input(z.object({ base64: z.string(), filename: z.string() }))
      .mutation(async ({ input }) => {
        const { storagePut } = await import("./storage");
        const buf = Buffer.from(input.base64.replace(/^data:[^;]+;base64,/, ""), "base64");
        const key = `reviews/${Date.now()}-${input.filename}`;
        const { url } = await storagePut(key, buf, "image/jpeg");
        return { url };
      }),
  }),

  // ─── Tracking ──────────────────────────────────────────────────────────────
  tracking: router({
    event: publicProcedure
      .input(z.object({
        event: z.enum(["PageView", "ViewContent", "AddToCart", "InitiateCheckout"]),
        contentId: z.string().optional(),
        contentName: z.string().optional(),
        contentCategory: z.string().optional(),
        price: z.number().optional(),
        currency: z.string().optional(),
        quantity: z.number().optional(),
        value: z.number().optional(),
        pageUrl: z.string().optional(),
        userPhone: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        const req = ctx.req as any;
        await trackTikTokEvent(db, input, req);
        return { ok: true };
      }),
  }),

  // ─── Settings ───────────────────────────────────────────────────────────────
  settings: router({
    getPublicPixels: publicProcedure.query(() => db.getPixelSettings()),
    getPixels: adminProcedure.query(() => db.getPixelSettings()),
    updatePixel: adminProcedure
      .input(z.object({
        platform: z.enum(["tiktok", "facebook", "google_ads"]),
        pixelId: z.string().optional(),
        accessToken: z.string().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(({ input: { platform, ...data } }) => db.updatePixelSetting(platform, data)),

    getSheetsSync: adminProcedure.query(() => db.getSheetsSyncConfig()),
    updateSheetsSync: adminProcedure
      .input(z.object({
        sheetId: z.string().optional(),
        syncOrders: z.boolean().optional(),
        syncCustomers: z.boolean().optional(),
        syncProducts: z.boolean().optional(),
        isActive: z.boolean().optional(),
      }))
      .mutation(({ input }) => db.updateSheetsSyncConfig(input)),

    // Backup thủ công toàn bộ dữ liệu lên Google Sheets Bepthaimall
    manualBackup: adminProcedure.mutation(async () => {
      const { syncToSheets, BEPTHAIMALL_SHEET_ID, BEPTHAIMALL_SHEET_URL } = await import('./sheets');
      const [ordersResult, customersResult, productsResult] = await Promise.all([
        db.getOrders({ limit: 10000 }).then(r => r?.items ?? []),
        db.getCustomers({ limit: 10000 }).then(r => r?.items ?? []),
        db.getProducts({ limit: 10000 }).then(r => r?.items ?? []),
      ]);
      try {
        const results = await syncToSheets(
          { sheetId: BEPTHAIMALL_SHEET_ID, syncOrders: true, syncCustomers: true, syncProducts: true },
          { orders: ordersResult, customers: customersResult, products: productsResult }
        );
        await db.updateSheetsSyncConfig({ sheetId: BEPTHAIMALL_SHEET_ID, isActive: true, syncOrders: true, syncCustomers: true, syncProducts: true });
        return { ok: true, results, sheetUrl: BEPTHAIMALL_SHEET_URL, syncedAt: new Date().toISOString() };
      } catch (err: any) {
        // gws CLI không khả dụng trên production — chỉ hoạt động trong môi trường dev
        const msg = err?.message ?? String(err);
        if (msg.includes('gws') || msg.includes('ENOENT') || msg.includes('not found')) {
          throw new Error('Chức năng backup Google Sheets chỉ khả dụng trong môi trường phát triển (sandbox). Vui lòng liên hệ quản trị viên để backup thủ công.');
        }
        throw err;
      }
    }),

    getBackupInfo: adminProcedure.query(async () => {
      const config = await db.getSheetsSyncConfig();
      return {
        sheetUrl: "https://docs.google.com/spreadsheets/d/1WntAoSiLjgTFdHGQvDWe6IArV9MtKmDJT0ANZJzKMNk/edit",
        sheetId: "1WntAoSiLjgTFdHGQvDWe6IArV9MtKmDJT0ANZJzKMNk",
        isActive: config?.isActive ?? false,
        lastSyncAt: config?.lastSyncAt ?? null,
      };
    }),

    // ─── Thông tin ngân hàng thanh toán QR ───
    getBankInfo: publicProcedure.query(async () => {
      const [bankBin, accountNumber, accountName] = await Promise.all([
        db.getSystemConfig('bank_bin'),
        db.getSystemConfig('bank_account_number'),
        db.getSystemConfig('bank_account_name'),
      ]);
      return {
        bankBin: bankBin ?? '970422',          // MB Bank default BIN
        accountNumber: accountNumber ?? '8350152228888',
        accountName: accountName ?? 'TRINH VAN DUNG',
      };
    }),

    updateBankInfo: adminProcedure
      .input(z.object({
        bankBin: z.string().min(1),
        accountNumber: z.string().min(1),
        accountName: z.string().min(1),
      }))
      .mutation(async ({ input }) => {
        await Promise.all([
          db.setSystemConfig('bank_bin', input.bankBin),
          db.setSystemConfig('bank_account_number', input.accountNumber),
          db.setSystemConfig('bank_account_name', input.accountName.toUpperCase()),
        ]);
        return { ok: true };
      }),
  }),

  // ─── Blog ────────────────────────────────────────────────────────────────────
  blog: router({
    list: publicProcedure
      .input(z.object({
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(50).default(12),
        category: z.string().optional(),
      }).optional())
      .query(async ({ input }) => {
        return db.getBlogPosts(input ?? {});
      }),

    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        const post = await db.getBlogPostBySlug(input.slug);
        if (!post) throw new TRPCError({ code: "NOT_FOUND", message: "Bài viết không tồn tại" });
        return post;
      }),

    adminList: adminProcedure
      .input(z.object({
        page: z.number().min(1).default(1),
        limit: z.number().min(1).max(100).default(20),
      }).optional())
      .query(async ({ input }) => {
        return db.getAdminBlogPosts(input ?? {});
      }),

    create: adminProcedure
      .input(z.object({
        title: z.string().min(1),
        slug: z.string().min(1),
        content: z.string().optional(),
        excerpt: z.string().optional(),
        thumbnail: z.string().optional(),
        category: z.string().default("blog"),
        isPublished: z.boolean().default(false),
        metaTitle: z.string().optional(),
        metaDescription: z.string().optional(),
        publishedAt: z.date().optional(),
      }))
      .mutation(async ({ input }) => {
        await db.createBlogPost(input);
        return { ok: true };
      }),

    update: adminProcedure
      .input(z.object({
        id: z.number(),
        title: z.string().min(1).optional(),
        slug: z.string().min(1).optional(),
        content: z.string().optional(),
        excerpt: z.string().optional(),
        thumbnail: z.string().optional(),
        category: z.string().optional(),
        isPublished: z.boolean().optional(),
        metaTitle: z.string().optional(),
        metaDescription: z.string().optional(),
        publishedAt: z.date().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateBlogPost(id, data);
        return { ok: true };
      }),

    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteBlogPost(input.id);
        return { ok: true };
      }),

    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const post = await db.getBlogPostById(input.id);
        if (!post) throw new TRPCError({ code: "NOT_FOUND" });
        return post;
      }),

    // Gắn/gỡ sản phẩm khỏi bài viết
    getPostProducts: adminProcedure
      .input(z.object({ postId: z.number() }))
      .query(async ({ input }) => db.getPostProducts(input.postId)),

    setPostProducts: adminProcedure
      .input(z.object({ postId: z.number(), productIds: z.array(z.number()) }))
      .mutation(async ({ input }) => {
        await db.setPostProducts(input.postId, input.productIds);
        return { ok: true };
      }),

    // Lấy bài viết gắn với sản phẩm (public)
    getByProduct: publicProcedure
      .input(z.object({ productId: z.number() }))
      .query(async ({ input }) => db.getProductPosts(input.productId)),
  }),

  // ─── Blog Categories (public) ─────────────────────────────────────────────────
  blogCategories: router({
    list: publicProcedure.query(async () => {
      // Return distinct categories from published posts
      const result = await db.getBlogCategories();
      return result;
    }),
  }),

  // ─── CRM: Chăm sóc khách hàng cho Sale / Quản lý / CEO ────────────────────────
  crm: router({
    // Màn hình chính của sale: "Khách của tôi hôm nay"
    myToday: publicProcedure
      .input(z.object({ staffId: z.number() }))
      .query(({ input }) => db.getCrmLeadsForStaff(input.staffId)),

    // Tìm kiếm nhanh theo SĐT/tên — mặc định chỉ trong khách của chính mình
    search: publicProcedure
      .input(z.object({ query: z.string(), staffId: z.number().optional(), ownOnly: z.boolean().default(true) }))
      .query(({ input }) => db.searchCrmLeads(input.query, input.ownOnly ? input.staffId : undefined)),

    detail: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const result = await db.getCrmLeadDetail(input.id);
        if (!result) throw new TRPCError({ code: "NOT_FOUND", message: "Không tìm thấy khách hàng" });
        return result;
      }),

    create: publicProcedure
      .input(z.object({
        name: z.string().min(1),
        phone: z.string().min(9).max(15),
        source: z.enum(["ads", "personal_channel", "returning_customer"]),
        assignedStaffId: z.number(),
        initialNote: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const existing = await db.getCrmLeadByPhone(input.phone);
        if (existing) throw new TRPCError({ code: "CONFLICT", message: "Số điện thoại này đã có trong hệ thống CRM" });
        return db.createCrmLead(input);
      }),

    // Thao tác nhanh: ghi 1 tương tác + cập nhật trạng thái/hẹn follow-up
    logInteraction: publicProcedure
      .input(z.object({
        leadId: z.number(),
        staffId: z.number(),
        type: z.enum(["nhan_tin", "goi_dien", "gap_truc_tiep"]),
        content: z.string().optional(),
        newStatus: z.enum(["moi", "dang_cham", "da_bao_gia", "chot", "khong_chot", "dai_han"]),
        nextFollowUpAt: z.string().optional(),
        orderValue: z.number().optional(),
      }))
      .mutation(({ input }) => db.logCrmInteraction({
        ...input,
        nextFollowUpAt: input.nextFollowUpAt ? new Date(input.nextFollowUpAt) : null,
      })),

    quickReplies: publicProcedure.query(() => db.getCrmQuickReplies()),

    // ── Quản lý ──
    managerList: publicProcedure
      .input(z.object({
        managerStaffId: z.number(),
        staffId: z.number().optional(),
        source: z.enum(["ads", "personal_channel", "returning_customer"]).optional(),
        status: z.enum(["moi", "dang_cham", "da_bao_gia", "chot", "khong_chot", "dai_han"]).optional(),
        search: z.string().optional(),
      }))
      .query(async ({ input }) => {
        await assertCrmManager(input.managerStaffId);
        const { managerStaffId, ...filters } = input;
        return db.getAllCrmLeads(filters);
      }),

    stuckLeads: publicProcedure
      .input(z.object({ managerStaffId: z.number() }))
      .query(async ({ input }) => {
        await assertCrmManager(input.managerStaffId);
        return db.getStuckCrmLeads();
      }),

    reassign: publicProcedure
      .input(z.object({ managerStaffId: z.number(), leadId: z.number(), newStaffId: z.number() }))
      .mutation(async ({ input }) => {
        await assertCrmManager(input.managerStaffId);
        return db.reassignCrmLead(input.leadId, input.newStaffId, input.managerStaffId);
      }),

    teamStaff: publicProcedure
      .input(z.object({ managerStaffId: z.number() }))
      .query(async ({ input }) => {
        await assertCrmManager(input.managerStaffId);
        return db.getAllStaff();
      }),

    createQuickReply: publicProcedure
      .input(z.object({ managerStaffId: z.number(), content: z.string().min(1) }))
      .mutation(async ({ input }) => {
        await assertCrmManager(input.managerStaffId);
        return db.createCrmQuickReply(input.content);
      }),

    updateQuickReply: publicProcedure
      .input(z.object({ managerStaffId: z.number(), id: z.number(), content: z.string().optional(), isActive: z.boolean().optional() }))
      .mutation(async ({ input }) => {
        await assertCrmManager(input.managerStaffId);
        return db.updateCrmQuickReply(input.id, { content: input.content, isActive: input.isActive });
      }),

    deleteQuickReply: publicProcedure
      .input(z.object({ managerStaffId: z.number(), id: z.number() }))
      .mutation(async ({ input }) => {
        await assertCrmManager(input.managerStaffId);
        return db.deleteCrmQuickReply(input.id);
      }),

    // ── CEO ──
    ceoDashboard: publicProcedure
      .input(z.object({ staffId: z.number() }))
      .query(async ({ input }) => {
        const s = await db.getStaffById(input.staffId);
        if (!s || !s.isActive || s.crmRole !== "ceo") throw new TRPCError({ code: "FORBIDDEN", message: "Chỉ CEO mới có quyền truy cập" });
        return db.getCrmCeoDashboard();
      }),
  }),
});

export type AppRouter = typeof appRouter;

