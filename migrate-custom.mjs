/**
 * Custom migration script - creates missing tables using DATABASE_URL from environment
 * Run: node migrate-custom.mjs
 */
import { createConnection } from "mysql2/promise";

const DB_URL = process.env.DATABASE_URL;
if (!DB_URL) {
  console.error("DATABASE_URL not set");
  process.exit(1);
}

const conn = await createConnection(DB_URL);

const tables = [
  {
    name: "products",
    sql: `CREATE TABLE IF NOT EXISTS products (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(500) NOT NULL,
      slug VARCHAR(500) NOT NULL UNIQUE,
      sku VARCHAR(100),
      brandId INT,
      categoryId INT,
      shortDescription TEXT,
      description TEXT,
      price DECIMAL(15,0) NOT NULL,
      originalPrice DECIMAL(15,0),
      costPrice DECIMAL(15,0),
      stock INT NOT NULL DEFAULT 0,
      soldCount INT NOT NULL DEFAULT 0,
      rating DECIMAL(3,1) DEFAULT 0.0,
      reviewCount INT NOT NULL DEFAULT 0,
      isActive BOOLEAN NOT NULL DEFAULT TRUE,
      isFeatured BOOLEAN NOT NULL DEFAULT FALSE,
      isNew BOOLEAN NOT NULL DEFAULT FALSE,
      weight DECIMAL(8,2),
      metaTitle VARCHAR(255),
      metaDescription TEXT,
      tags JSON,
      attributes JSON,
      createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,
  },
  {
    name: "product_images",
    sql: `CREATE TABLE IF NOT EXISTS product_images (
      id INT AUTO_INCREMENT PRIMARY KEY,
      productId INT NOT NULL,
      url TEXT NOT NULL,
      altText VARCHAR(255),
      sortOrder INT DEFAULT 0,
      createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`,
  },
  {
    name: "product_reviews",
    sql: `CREATE TABLE IF NOT EXISTS product_reviews (
      id INT AUTO_INCREMENT PRIMARY KEY,
      productId INT NOT NULL,
      customerId INT,
      customerName VARCHAR(255) NOT NULL,
      rating INT NOT NULL,
      comment TEXT,
      images JSON,
      isVerified BOOLEAN DEFAULT FALSE,
      isApproved BOOLEAN DEFAULT TRUE,
      createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`,
  },
  {
    name: "customers",
    sql: `CREATE TABLE IF NOT EXISTS customers (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      phone VARCHAR(20),
      email VARCHAR(320),
      address TEXT,
      city VARCHAR(100),
      district VARCHAR(100),
      ward VARCHAR(100),
      totalOrders INT NOT NULL DEFAULT 0,
      totalSpent DECIMAL(15,0) DEFAULT 0,
      source VARCHAR(100),
      notes TEXT,
      createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,
  },
  {
    name: "vouchers",
    sql: `CREATE TABLE IF NOT EXISTS vouchers (
      id INT AUTO_INCREMENT PRIMARY KEY,
      code VARCHAR(50) NOT NULL UNIQUE,
      type ENUM('discount_percent','discount_amount','free_shipping') NOT NULL,
      value DECIMAL(15,0) NOT NULL,
      minOrderAmount DECIMAL(15,0) DEFAULT 0,
      maxDiscount DECIMAL(15,0),
      usageLimit INT,
      usedCount INT NOT NULL DEFAULT 0,
      isActive BOOLEAN NOT NULL DEFAULT TRUE,
      startDate TIMESTAMP NULL,
      endDate TIMESTAMP NULL,
      description TEXT,
      createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`,
  },
  {
    name: "flash_sales",
    sql: `CREATE TABLE IF NOT EXISTS flash_sales (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      type ENUM('flash_sale','mega_sale') NOT NULL DEFAULT 'flash_sale',
      discountPercent INT NOT NULL,
      startDate TIMESTAMP NOT NULL,
      endDate TIMESTAMP NOT NULL,
      isActive BOOLEAN NOT NULL DEFAULT TRUE,
      productIds JSON,
      createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`,
  },
  {
    name: "orders",
    sql: `CREATE TABLE IF NOT EXISTS orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      orderCode VARCHAR(50) NOT NULL UNIQUE,
      customerId INT,
      customerName VARCHAR(255) NOT NULL,
      customerPhone VARCHAR(20) NOT NULL,
      customerEmail VARCHAR(320),
      shippingAddress TEXT NOT NULL,
      shippingCity VARCHAR(100),
      shippingDistrict VARCHAR(100),
      shippingWard VARCHAR(100),
      subtotal DECIMAL(15,0) NOT NULL,
      shippingFee DECIMAL(10,0) DEFAULT 0,
      discount DECIMAL(15,0) DEFAULT 0,
      total DECIMAL(15,0) NOT NULL,
      voucherCode VARCHAR(50),
      paymentMethod ENUM('vnpay','momo','credit_card','installment','cod') NOT NULL DEFAULT 'cod',
      paymentStatus ENUM('pending','paid','failed','refunded') NOT NULL DEFAULT 'pending',
      orderStatus ENUM('pending','confirmed','processing','shipping','delivered','cancelled','returned') NOT NULL DEFAULT 'pending',
      source VARCHAR(100) DEFAULT 'website',
      staffId INT,
      affiliateCode VARCHAR(50),
      notes TEXT,
      createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,
  },
  {
    name: "order_items",
    sql: `CREATE TABLE IF NOT EXISTS order_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      orderId INT NOT NULL,
      productId INT NOT NULL,
      productName VARCHAR(500) NOT NULL,
      productImage TEXT,
      quantity INT NOT NULL,
      price DECIMAL(15,0) NOT NULL,
      originalPrice DECIMAL(15,0),
      createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`,
  },
  {
    name: "staff",
    sql: `CREATE TABLE IF NOT EXISTS staff (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      phone VARCHAR(20),
      email VARCHAR(320),
      affiliateCode VARCHAR(50) NOT NULL UNIQUE,
      totalOrders INT NOT NULL DEFAULT 0,
      totalRevenue DECIMAL(15,0) DEFAULT 0,
      commission DECIMAL(5,2) DEFAULT 5.00,
      isActive BOOLEAN NOT NULL DEFAULT TRUE,
      createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,
  },
  {
    name: "posts",
    sql: `CREATE TABLE IF NOT EXISTS posts (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(500) NOT NULL,
      slug VARCHAR(500) NOT NULL UNIQUE,
      excerpt TEXT,
      content TEXT,
      thumbnail TEXT,
      authorId INT,
      isPublished BOOLEAN DEFAULT FALSE,
      metaTitle VARCHAR(255),
      metaDescription TEXT,
      publishedAt TIMESTAMP NULL,
      createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,
  },
  {
    name: "pixel_settings",
    sql: `CREATE TABLE IF NOT EXISTS pixel_settings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      platform ENUM('tiktok','facebook','google_ads') NOT NULL UNIQUE,
      pixelId VARCHAR(255),
      accessToken TEXT,
      isActive BOOLEAN NOT NULL DEFAULT FALSE,
      updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,
  },
  {
    name: "sheets_sync_config",
    sql: `CREATE TABLE IF NOT EXISTS sheets_sync_config (
      id INT AUTO_INCREMENT PRIMARY KEY,
      sheetId VARCHAR(255),
      serviceAccountJson TEXT,
      syncOrders BOOLEAN DEFAULT TRUE,
      syncCustomers BOOLEAN DEFAULT TRUE,
      syncProducts BOOLEAN DEFAULT TRUE,
      lastSyncAt TIMESTAMP NULL,
      isActive BOOLEAN DEFAULT FALSE,
      updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,
  },
  {
    name: "cart_items",
    sql: `CREATE TABLE IF NOT EXISTS cart_items (
      id INT AUTO_INCREMENT PRIMARY KEY,
      sessionId VARCHAR(128) NOT NULL,
      productId INT NOT NULL,
      quantity INT NOT NULL DEFAULT 1,
      createdAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updatedAt TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,
  },
];

for (const t of tables) {
  try {
    await conn.execute(t.sql);
    console.log(`✅ Table '${t.name}' ready`);
  } catch (e) {
    console.error(`❌ Table '${t.name}': ${e.message}`);
  }
}

// Seed data
const seeds = [
  {
    name: "brands",
    sql: `INSERT IGNORE INTO brands (name, slug, description) VALUES
      ('Fudeer', 'fudeer', 'Thương hiệu máy hút mùi cao cấp với công nghệ động cơ ly tâm tiên tiến'),
      ('Dusler', 'dusler', 'Thương hiệu bếp từ và nồi cao cấp nhập khẩu từ Đức'),
      ('Yamato', 'yamato', 'Thương hiệu bếp từ Nhật Bản cao cấp, công suất lớn'),
      ('Nobinox', 'nobinox', 'Thương hiệu chậu rửa và vòi rửa bát cao cấp nhập khẩu từ Ý')`,
  },
  {
    name: "categories",
    sql: `INSERT IGNORE INTO categories (name, slug, description, sortOrder) VALUES
      ('Máy hút mùi', 'may-hut-mui', 'Máy hút mùi bếp cao cấp các loại', 1),
      ('Bếp từ', 'bep-tu', 'Bếp từ đơn và đôi cao cấp', 2),
      ('Chậu rửa bát', 'chau-rua-bat', 'Chậu rửa inox cao cấp', 3),
      ('Vòi rửa bát', 'voi-rua-bat', 'Vòi rửa bát cao cấp', 4),
      ('Nồi và bộ nồi', 'noi-bo-noi', 'Bộ nồi cao cấp nhập khẩu', 5)`,
  },
  {
    name: "products",
    sql: `INSERT IGNORE INTO products (name, slug, sku, brandId, categoryId, shortDescription, price, originalPrice, costPrice, stock, soldCount, rating, reviewCount, isActive, isFeatured, isNew, attributes) VALUES
      ('Máy hút mùi Fudeer X9 Turbo thân Inox, lực hút 2600m³/h, tự làm sạch nhiệt', 'may-hut-mui-fudeer-x9-turbo', 'FUDEER-X9-TURBO', 1, 1, 'Máy hút mùi X9 Turbo thân Inox cao cấp, động cơ ly tâm cánh thép 300W, lực hút 2600m³/h.', 5600000, 7500000, 3800000, 45, 24, 4.8, 12, true, true, false, '{"Công suất":"300W","Lực hút":"2600m³/h","Chất liệu":"Inox cao cấp","Bảo hành":"2 năm"}'),
      ('Máy hút mùi Fudeer T8 Turbo công suất 2600m³/h động cơ ly tâm cánh thép', 'may-hut-mui-fudeer-t8-turbo', 'FUDEER-T8-TURBO', 1, 1, 'Siêu phẩm T8 Turbo với động cơ ly tâm cánh thép, lực hút 2600m³/h, tự động sấy và làm sạch.', 6200000, 8500000, 4200000, 38, 28, 4.9, 18, true, true, false, '{"Công suất":"300W","Lực hút":"2600m³/h","Bảo hành":"2 năm"}'),
      ('Bếp từ Dusler 8806plus cao cấp, đa chức năng, hiệu năng cao, bảo hành 5 năm', 'bep-tu-dusler-8806plus', 'DUSLER-8806PLUS', 2, 2, 'Bếp từ đôi Dusler 8806plus nhập khẩu Đức, mặt kính Schott Ceran, mâm từ EGO, công suất 3700W/vùng.', 10045000, 14000000, 6500000, 25, 10, 4.7, 8, true, true, false, '{"Công suất":"3700W/vùng","Mặt kính":"Schott Ceran","Mâm từ":"EGO (Đức)","Bảo hành":"5 năm"}'),
      ('Bếp từ Đức DUSLER DLS 662EU mặt kính Schott Ceran, mâm từ EGO, công suất 3700W/vùng nấu', 'bep-tu-dusler-dls-662eu', 'DUSLER-DLS-662EU', 2, 2, 'Bếp từ đôi Dusler DLS 662EU nhập khẩu Đức, thiết kế sang trọng, mặt kính Schott Ceran.', 16500000, 22000000, 11000000, 15, 1, 4.6, 3, true, false, false, '{"Công suất":"3700W/vùng","Mặt kính":"Schott Ceran","Bảo hành":"3 năm"}'),
      ('Bếp từ Đức DUSLER DLE 795LX cao cấp, mặt kính Schott Ceran, mâm từ EGO Đức', 'bep-tu-dusler-dle-795lx', 'DUSLER-DLE-795LX', 2, 2, 'Bếp từ đơn Dusler DLE 795LX nhập khẩu Đức, thiết kế mỏng gọn, mặt kính Schott Ceran cao cấp.', 8500000, 12000000, 5500000, 20, 5, 4.5, 4, true, false, true, '{"Công suất":"3700W","Mặt kính":"Schott Ceran","Loại":"Bếp đơn","Bảo hành":"3 năm"}'),
      ('Bếp Nhật Yamato YMT-522ST Cao Cấp, kim sa đen tinh vân, công suất 5200W', 'bep-tu-yamato-ymt-522st', 'YAMATO-YMT-522ST', 3, 2, 'Bếp từ đôi Yamato YMT-522ST mặt kính kim sa đen tinh vân sang trọng, công suất khủng 5200W.', 10700000, 15000000, 7000000, 30, 9, 4.8, 7, true, true, true, '{"Công suất":"5200W","Mặt kính":"Kim sa đen tinh vân","Bảo hành":"2 năm"}'),
      ('Bếp Nhật Yamato IHC-Y399 cao cấp mặt kính NEG, Autolock, công suất 3000W/vùng', 'bep-tu-yamato-ihc-y399', 'YAMATO-IHC-Y399', 3, 2, 'Bếp từ đôi Yamato IHC-Y399 mặt kính NEG cao cấp, tính năng Autolock an toàn.', 17500000, 24000000, 12000000, 12, 2, 4.7, 5, true, false, false, '{"Công suất":"3000W/vùng","Mặt kính":"NEG","Tính năng":"Autolock","Bảo hành":"2 năm"}'),
      ('Chậu rửa bát 1 hố thương hiệu Ý Nobinox Liken NL780 - Bảo hành 10 năm', 'chau-rua-bat-nobinox-nl780', 'NOBINOX-NL780', 4, 3, 'Chậu rửa bát 1 hố Nobinox NL780 inox 304 POSCO cao cấp nhập khẩu từ Ý, bảo hành 10 năm.', 5060000, 7000000, 3200000, 40, 5, 4.6, 6, true, false, false, '{"Chất liệu":"Inox 304 POSCO","Số hố":"1","Bảo hành":"10 năm","Xuất xứ":"Ý"}'),
      ('Chậu Nobinox Liken NL725D inox vân siêu mịn cao cấp, Inox 304 POSCO', 'chau-rua-nobinox-nl725d', 'NOBINOX-NL725D', 4, 3, 'Chậu rửa đôi Nobinox NL725D inox 304 POSCO, bề mặt vân siêu mịn, thiết kế sang trọng.', 5300000, 7500000, 3400000, 35, 3, 4.5, 4, true, false, false, '{"Chất liệu":"Inox 304 POSCO","Số hố":"2","Bảo hành":"10 năm","Xuất xứ":"Ý"}'),
      ('Vòi rửa bát Nobinox Ý NX202 cao cấp, inox 304, chống rỉ sét', 'voi-rua-bat-nobinox-nx202', 'NOBINOX-NX202', 4, 4, 'Vòi rửa bát Nobinox NX202 inox 304 cao cấp nhập khẩu từ Ý, thiết kế sang trọng.', 2900000, 4000000, 1800000, 50, 10, 4.7, 9, true, false, true, '{"Chất liệu":"Inox 304","Xuất xứ":"Ý","Bảo hành":"5 năm"}'),
      ('Chậu rửa chén YMT-628 inox 304 Yamato Cao Cấp', 'chau-rua-chen-yamato-ymt-628', 'YAMATO-YMT-628', 3, 3, 'Chậu rửa chén Yamato YMT-628 inox 304 cao cấp, thiết kế hiện đại.', 4700000, 6500000, 3000000, 28, 4, 4.4, 3, true, false, false, '{"Chất liệu":"Inox 304","Số hố":"2","Bảo hành":"5 năm"}'),
      ('Bộ nồi Đức Dusler cao cấp 5 món DUSLER DL12138R-9', 'bo-noi-dusler-dl12138r-9', 'DUSLER-DL12138R-9', 2, 5, 'Bộ nồi cao cấp 5 món Dusler DL12138R-9 nhập khẩu từ Đức, phù hợp với mọi loại bếp.', 1650000, 2500000, 1000000, 60, 10, 4.6, 7, true, false, false, '{"Số món":"5","Xuất xứ":"Đức","Bảo hành":"2 năm"}')`,
  },
  {
    name: "product_images",
    sql: `INSERT IGNORE INTO product_images (productId, url, altText, sortOrder) VALUES
      (1, 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80', 'Máy hút mùi Fudeer X9 Turbo', 0),
      (1, 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=70', 'X9 Turbo góc 2', 1),
      (2, 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80', 'Máy hút mùi Fudeer T8 Turbo', 0),
      (3, 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600&q=80', 'Bếp từ Dusler 8806plus', 0),
      (4, 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600&q=80', 'Bếp từ Dusler DLS 662EU', 0),
      (5, 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600&q=80', 'Bếp từ Dusler DLE 795LX', 0),
      (6, 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600&q=80', 'Bếp từ Yamato YMT-522ST', 0),
      (7, 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600&q=80', 'Bếp từ Yamato IHC-Y399', 0),
      (8, 'https://images.unsplash.com/photo-1584622781867-1c5fe959b76e?w=600&q=80', 'Chậu rửa Nobinox NL780', 0),
      (9, 'https://images.unsplash.com/photo-1584622781867-1c5fe959b76e?w=600&q=80', 'Chậu rửa Nobinox NL725D', 0),
      (10, 'https://images.unsplash.com/photo-1584622781867-1c5fe959b76e?w=600&q=80', 'Vòi rửa Nobinox NX202', 0),
      (11, 'https://images.unsplash.com/photo-1584622781867-1c5fe959b76e?w=600&q=80', 'Chậu rửa Yamato YMT-628', 0),
      (12, 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80', 'Bộ nồi Dusler 5 món', 0)`,
  },
  {
    name: "product_reviews",
    sql: `INSERT IGNORE INTO product_reviews (productId, customerName, rating, comment, isVerified, isApproved) VALUES
      (1, 'Chị Lan A**', 5, 'Máy hút mùi rất mạnh, hút sạch hoàn toàn mùi bếp. Tính năng tự làm sạch rất tiện lợi. Giao hàng nhanh, nhân viên tư vấn nhiệt tình!', true, true),
      (1, 'Anh Minh T**', 5, 'Sản phẩm chất lượng cao, thân Inox bóng đẹp. Lắp đặt nhanh gọn, hoạt động êm ái. Rất hài lòng!', true, true),
      (1, 'Chị Hoa N**', 4, 'Máy hút tốt, thiết kế đẹp. Giá hơi cao nhưng xứng đáng với chất lượng.', true, true),
      (2, 'Anh Đức P**', 5, 'T8 Turbo là siêu phẩm! Hút cực mạnh, tự làm sạch hoàn toàn. Nhà bếp luôn thơm thoáng!', true, true),
      (2, 'Chị Mai L**', 5, 'Mua về dùng được 3 tháng rồi, chất lượng tuyệt vời. Máy hoạt động ổn định.', true, true),
      (3, 'Anh Hùng V**', 5, 'Bếp từ Dusler 8806plus cực kỳ chất lượng. Mặt kính Schott Ceran rất bền, nấu ăn nhanh hơn hẳn. Bảo hành 5 năm rất yên tâm.', true, true),
      (3, 'Chị Thu H**', 4, 'Sản phẩm tốt, thiết kế đẹp. Nấu ăn nhanh, tiết kiệm điện. Nhân viên lắp đặt chuyên nghiệp.', true, true),
      (6, 'Anh Tùng B**', 5, 'Yamato YMT-522ST thiết kế cực đẹp với mặt kính kim sa đen. Công suất 5200W nấu rất nhanh. Rất ưng ý!', true, true),
      (8, 'Chị Linh K**', 5, 'Chậu rửa Nobinox chất lượng cao, inox dày dặn, không bị rỉ sét. Bảo hành 10 năm rất yên tâm.', true, true),
      (10, 'Anh Nam Q**', 5, 'Vòi rửa Nobinox đẹp, chắc chắn. Nước chảy mạnh đều. Lắp đặt dễ dàng.', true, true)`,
  },
  {
    name: "customers",
    sql: `INSERT IGNORE INTO customers (name, phone, email, address, city, totalOrders, totalSpent, source) VALUES
      ('Nguyễn Thị Lan', '0912345678', 'lan.nguyen@gmail.com', '15 Đường Lê Lợi, Phường Trung Thành', 'Thái Nguyên', 3, 18900000, 'tiktok'),
      ('Trần Văn Minh', '0987654321', 'minh.tran@gmail.com', '42 Đường Hoàng Văn Thụ', 'Thái Nguyên', 2, 12500000, 'facebook'),
      ('Lê Thị Hoa', '0965432109', null, '8 Ngõ 5, Phường Phan Đình Phùng', 'Thái Nguyên', 1, 5600000, 'tiktok'),
      ('Phạm Văn Đức', '0934567890', 'duc.pham@gmail.com', '120 Đường Cách Mạng Tháng 8', 'Thái Nguyên', 4, 45000000, 'website'),
      ('Hoàng Thị Mai', '0978901234', null, '33 Đường Bắc Kạn', 'Thái Nguyên', 2, 16000000, 'zalo'),
      ('Vũ Thị Thu', '0956789012', 'thu.vu@gmail.com', '7 Đường Minh Cầu', 'Thái Nguyên', 1, 10045000, 'shopee'),
      ('Đặng Văn Hùng', '0923456789', null, '55 Phố Bến Oánh', 'Thái Nguyên', 3, 32000000, 'tiktok'),
      ('Bùi Thị Linh', '0945678901', 'linh.bui@gmail.com', '18 Đường Lương Ngọc Quyến', 'Thái Nguyên', 2, 8900000, 'facebook')`,
  },
  {
    name: "vouchers",
    sql: `INSERT IGNORE INTO vouchers (code, type, value, minOrderAmount, maxDiscount, usageLimit, description) VALUES
      ('BEPTHAI10', 'discount_percent', 10, 2000000, 500000, 100, 'Giảm 10% tối đa 500K cho đơn từ 2 triệu'),
      ('FREESHIP', 'free_shipping', 0, 1000000, null, 200, 'Miễn phí vận chuyển cho đơn từ 1 triệu'),
      ('GIAM200K', 'discount_amount', 200000, 3000000, null, 50, 'Giảm thẳng 200K cho đơn từ 3 triệu'),
      ('MEGA15', 'discount_percent', 15, 5000000, 1000000, 30, 'Mega sale giảm 15% tối đa 1 triệu cho đơn từ 5 triệu'),
      ('NEWCUS', 'discount_percent', 5, 0, 300000, 500, 'Ưu đãi 5% cho khách hàng mới')`,
  },
  {
    name: "flash_sales",
    sql: `INSERT IGNORE INTO flash_sales (name, type, discountPercent, startDate, endDate, isActive, productIds) VALUES
      ('Flash Sale Cuối Tuần', 'flash_sale', 20, NOW(), DATE_ADD(NOW(), INTERVAL 2 DAY), true, '[1,2,3]'),
      ('Mega Sale Tháng 7', 'mega_sale', 25, NOW(), DATE_ADD(NOW(), INTERVAL 7 DAY), true, '[1,2,3,6,7]')`,
  },
  {
    name: "staff",
    sql: `INSERT IGNORE INTO staff (name, phone, affiliateCode, totalOrders, totalRevenue, commission) VALUES
      ('Dũng Trịnh Văn', '0966388746', 'DUNG-BT', 9, 95000000, 5.00),
      ('Thái Oanh Bếp', '0912000001', 'OANH-BT', 7, 72000000, 5.00),
      ('Anh Nam', '0912000002', 'NAM-BT', 6, 58000000, 4.50),
      ('Thái Hợi Bếp', '0912000003', 'HOI-BT', 6, 55000000, 4.50),
      ('Thái Phương Bếp', '0912000004', 'PHUONG-BT', 6, 52000000, 4.50),
      ('Thái Hoàng Bếp', '0912000005', 'HOANG-BT', 5, 48000000, 4.00),
      ('Thái Vũ Bếp', '0912000006', 'VU-BT', 5, 45000000, 4.00),
      ('Thái Anh Bếp', '0912000007', 'ANH-BT', 3, 28000000, 4.00)`,
  },
  {
    name: "orders",
    sql: `INSERT IGNORE INTO orders (orderCode, customerId, customerName, customerPhone, shippingAddress, shippingCity, subtotal, shippingFee, discount, total, paymentMethod, paymentStatus, orderStatus, source, staffId) VALUES
      ('BT-2026-001', 1, 'Nguyễn Thị Lan', '0912345678', '15 Đường Lê Lợi, Phường Trung Thành', 'Thái Nguyên', 5600000, 0, 0, 5600000, 'cod', 'paid', 'delivered', 'tiktok-personal', 1),
      ('BT-2026-002', 2, 'Trần Văn Minh', '0987654321', '42 Đường Hoàng Văn Thụ', 'Thái Nguyên', 6200000, 0, 620000, 5580000, 'momo', 'paid', 'delivered', 'facebook', 2),
      ('BT-2026-003', 4, 'Phạm Văn Đức', '0934567890', '120 Đường Cách Mạng Tháng 8', 'Thái Nguyên', 10045000, 0, 0, 10045000, 'vnpay', 'paid', 'delivered', 'website', 1),
      ('BT-2026-004', 7, 'Đặng Văn Hùng', '0923456789', '55 Phố Bến Oánh', 'Thái Nguyên', 10700000, 0, 0, 10700000, 'cod', 'pending', 'confirmed', 'tiktok-personal', 3),
      ('BT-2026-005', 5, 'Hoàng Thị Mai', '0978901234', '33 Đường Bắc Kạn', 'Thái Nguyên', 16500000, 0, 1650000, 14850000, 'credit_card', 'paid', 'shipping', 'facebook', 2),
      ('BT-2026-006', 3, 'Lê Thị Hoa', '0965432109', '8 Ngõ 5, Phường Phan Đình Phùng', 'Thái Nguyên', 5600000, 0, 280000, 5320000, 'momo', 'paid', 'delivered', 'tiktok-personal', 4),
      ('BT-2026-007', 6, 'Vũ Thị Thu', '0956789012', '7 Đường Minh Cầu', 'Thái Nguyên', 10045000, 0, 0, 10045000, 'vnpay', 'paid', 'delivered', 'shopee', 1),
      ('BT-2026-008', 8, 'Bùi Thị Linh', '0945678901', '18 Đường Lương Ngọc Quyến', 'Thái Nguyên', 5060000, 30000, 0, 5090000, 'cod', 'pending', 'pending', 'zalo', 5)`,
  },
  {
    name: "order_items",
    sql: `INSERT IGNORE INTO order_items (orderId, productId, productName, quantity, price, originalPrice) VALUES
      (1, 1, 'Máy hút mùi Fudeer X9 Turbo thân Inox, lực hút 2600m³/h', 1, 5600000, 7500000),
      (2, 2, 'Máy hút mùi Fudeer T8 Turbo công suất 2600m³/h', 1, 6200000, 8500000),
      (3, 3, 'Bếp từ Dusler 8806plus cao cấp, bảo hành 5 năm', 1, 10045000, 14000000),
      (4, 6, 'Bếp Nhật Yamato YMT-522ST Cao Cấp, công suất 5200W', 1, 10700000, 15000000),
      (5, 4, 'Bếp từ Đức DUSLER DLS 662EU mặt kính Schott Ceran', 1, 16500000, 22000000),
      (6, 1, 'Máy hút mùi Fudeer X9 Turbo thân Inox, lực hút 2600m³/h', 1, 5600000, 7500000),
      (7, 3, 'Bếp từ Dusler 8806plus cao cấp, bảo hành 5 năm', 1, 10045000, 14000000),
      (8, 8, 'Chậu rửa bát 1 hố Nobinox Liken NL780', 1, 5060000, 7000000)`,
  },
  {
    name: "pixel_settings",
    sql: `INSERT IGNORE INTO pixel_settings (platform, isActive) VALUES ('tiktok', false), ('facebook', false), ('google_ads', false)`,
  },
  {
    name: "sheets_sync_config",
    sql: `INSERT IGNORE INTO sheets_sync_config (syncOrders, syncCustomers, syncProducts, isActive) VALUES (true, true, true, false)`,
  },
];

console.log("\n📦 Seeding data...");
for (const s of seeds) {
  try {
    await conn.execute(s.sql);
    console.log(`✅ Seeded '${s.name}'`);
  } catch (e) {
    console.error(`❌ Seed '${s.name}': ${e.message}`);
  }
}

console.log("\n✅ Migration & seed completed!");
await conn.end();
