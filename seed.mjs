import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as dotenv from "dotenv";
dotenv.config();

const conn = await mysql.createConnection(process.env.DATABASE_URL);
const db = drizzle(conn);

// ─── Brands ───────────────────────────────────────────────────────────────────
await conn.execute(`INSERT IGNORE INTO brands (name, slug, description) VALUES
  ('Fudeer', 'fudeer', 'Thương hiệu máy hút mùi cao cấp với công nghệ động cơ ly tâm tiên tiến'),
  ('Dusler', 'dusler', 'Thương hiệu bếp từ và nồi cao cấp nhập khẩu từ Đức'),
  ('Yamato', 'yamato', 'Thương hiệu bếp từ Nhật Bản cao cấp, công suất lớn'),
  ('Nobinox', 'nobinox', 'Thương hiệu chậu rửa và vòi rửa bát cao cấp nhập khẩu từ Ý')
`);

// ─── Categories ───────────────────────────────────────────────────────────────
await conn.execute(`INSERT IGNORE INTO categories (name, slug, description, sortOrder) VALUES
  ('Máy hút mùi', 'may-hut-mui', 'Máy hút mùi bếp cao cấp các loại', 1),
  ('Bếp từ', 'bep-tu', 'Bếp từ đơn và đôi cao cấp', 2),
  ('Chậu rửa bát', 'chau-rua-bat', 'Chậu rửa inox cao cấp', 3),
  ('Vòi rửa bát', 'voi-rua-bat', 'Vòi rửa bát cao cấp', 4),
  ('Nồi và bộ nồi', 'noi-bo-noi', 'Bộ nồi cao cấp nhập khẩu', 5)
`);

// ─── Products ─────────────────────────────────────────────────────────────────
await conn.execute(`INSERT IGNORE INTO products 
  (name, slug, sku, brandId, categoryId, shortDescription, description, price, originalPrice, costPrice, stock, soldCount, rating, reviewCount, isActive, isFeatured, isNew, metaTitle, metaDescription, attributes)
VALUES
  (
    'Máy hút mùi Fudeer X9 Turbo thân Inox, lực hút 2600m³/h, tự làm sạch nhiệt',
    'may-hut-mui-fudeer-x9-turbo',
    'FUDEER-X9-TURBO',
    1, 1,
    'Máy hút mùi X9 Turbo thân Inox cao cấp, động cơ ly tâm cánh thép 300W, lực hút 2600m³/h, tự động làm sạch bằng nhiệt, điều khiển cảm ứng vẫy tay.',
    '<h3>Thân Inox cao cấp - Bền bỉ vượt thời gian</h3><p>Toàn bộ thân máy được làm từ Inox cao cấp, mang lại vẻ ngoài sáng bóng, chắc chắn và độ bền cực cao. Không lo rỉ sét, dễ dàng lau chùi.</p><h3>Sức hút cực đại 2600m³/h</h3><p>Động cơ ly tâm cánh thép liền khối công suất 300W, tạo lực hút cực mạnh lên đến 2600m³/h. Hút sạch triệt để mọi mùi hôi, khói bếp và hơi dầu mỡ.</p><h3>Tự động làm sạch bằng nhiệt</h3><p>Tính năng sấy nóng tự động làm sạch khoang máy. Dầu mỡ tự tan chảy và chảy xuống máng hứng.</p><h3>Điều khiển cảm ứng vẫy tay</h3><p>Điều khiển mọi chức năng chỉ bằng một cái vẫy tay, cực kỳ tiện lợi và vệ sinh.</p>',
    5600000, 7500000, 3800000,
    45, 24, 4.8, 12,
    true, true, false,
    'Máy hút mùi Fudeer X9 Turbo - Bếp Thái',
    'Máy hút mùi X9 Turbo thân Inox, lực hút 2600m³/h, tự làm sạch nhiệt. Mua ngay tại Bếp Thái - Thái Nguyên.',
    JSON_OBJECT('Công suất', '300W', 'Lực hút', '2600m³/h', 'Chất liệu thân', 'Inox cao cấp', 'Điều khiển', 'Cảm ứng vẫy tay', 'Tính năng đặc biệt', 'Tự làm sạch nhiệt', 'Bảo hành', '2 năm')
  ),
  (
    'Máy hút mùi Fudeer T8 Turbo công suất 2600m³/h động cơ ly tâm cánh thép, tự động sấy tự động làm sạch',
    'may-hut-mui-fudeer-t8-turbo',
    'FUDEER-T8-TURBO',
    1, 1,
    'Siêu phẩm máy hút mùi T8 Turbo với động cơ ly tâm cánh thép, lực hút 2600m³/h, tự động sấy và tự động làm sạch hoàn toàn.',
    '<h3>Động cơ ly tâm cánh thép tiên tiến</h3><p>Công nghệ động cơ ly tâm cánh thép cho hiệu suất hút vượt trội, bền bỉ theo thời gian.</p><h3>Tự động sấy và tự động làm sạch</h3><p>Hệ thống sấy nóng tự động giúp làm sạch hoàn toàn khoang máy sau mỗi lần sử dụng, không cần vệ sinh thủ công.</p><h3>Lực hút 2600m³/h</h3><p>Đảm bảo hút sạch 100% mùi bếp, khói và hơi dầu mỡ trong không gian bếp lớn.</p>',
    6200000, 8500000, 4200000,
    38, 28, 4.9, 18,
    true, true, false,
    'Máy hút mùi Fudeer T8 Turbo - Bếp Thái',
    'Máy hút mùi T8 Turbo 2600m³/h tự động sấy tự động làm sạch. Mua ngay tại Bếp Thái.',
    JSON_OBJECT('Công suất', '300W', 'Lực hút', '2600m³/h', 'Tính năng', 'Tự động sấy + Tự làm sạch', 'Điều khiển', 'Cảm ứng', 'Bảo hành', '2 năm')
  ),
  (
    'Bếp từ Dusler 8806plus cao cấp, đa chức năng, hiệu năng cao, bền bỉ, bảo hành 5 năm',
    'bep-tu-dusler-8806plus',
    'DUSLER-8806PLUS',
    2, 2,
    'Bếp từ đôi Dusler 8806plus cao cấp nhập khẩu từ Đức, mặt kính Schott Ceran, mâm từ EGO, công suất 3700W/vùng nấu, bảo hành 5 năm.',
    '<h3>Mặt kính Schott Ceran nhập khẩu Đức</h3><p>Mặt kính cao cấp nhất thế giới, chịu nhiệt tốt, dễ lau chùi, bền bỉ theo thời gian.</p><h3>Mâm từ EGO - Đức</h3><p>Mâm từ chính hãng EGO đảm bảo hiệu suất nấu ổn định, tiết kiệm điện tối đa.</p><h3>Công suất 3700W/vùng nấu</h3><p>Công suất lớn giúp đun sôi nhanh, nấu ăn hiệu quả cho cả gia đình.</p><h3>Bảo hành 5 năm</h3><p>Chính sách bảo hành dài nhất trong phân khúc, đảm bảo an tâm sử dụng lâu dài.</p>',
    10045000, 14000000, 6500000,
    25, 10, 4.7, 8,
    true, true, false,
    'Bếp từ Dusler 8806plus - Bếp Thái Thái Nguyên',
    'Bếp từ Dusler 8806plus mặt kính Schott Ceran, mâm từ EGO, công suất 3700W, bảo hành 5 năm.',
    JSON_OBJECT('Công suất', '3700W/vùng', 'Mặt kính', 'Schott Ceran (Đức)', 'Mâm từ', 'EGO (Đức)', 'Số vùng nấu', '2', 'Bảo hành', '5 năm')
  ),
  (
    'Bếp từ Đức DUSLER DLS 662EU mặt kính Schott Ceran, mâm từ EGO, công suất 3700W/vùng nấu',
    'bep-tu-dusler-dls-662eu',
    'DUSLER-DLS-662EU',
    2, 2,
    'Bếp từ đôi Dusler DLS 662EU nhập khẩu Đức, thiết kế sang trọng, mặt kính Schott Ceran, hiệu suất cao.',
    '<h3>Thiết kế sang trọng, hiện đại</h3><p>Đường nét thiết kế tinh tế, phù hợp với mọi không gian bếp hiện đại.</p><h3>Mặt kính Schott Ceran</h3><p>Chất liệu kính cao cấp nhập khẩu từ Đức, chịu nhiệt xuất sắc.</p><h3>Công suất 3700W/vùng</h3><p>Đảm bảo nấu nhanh, tiết kiệm thời gian cho gia đình.</p>',
    16500000, 22000000, 11000000,
    15, 1, 4.6, 3,
    true, false, false,
    'Bếp từ Dusler DLS 662EU - Bếp Thái',
    'Bếp từ Dusler DLS 662EU mặt kính Schott Ceran, mâm từ EGO, công suất 3700W/vùng nấu.',
    JSON_OBJECT('Công suất', '3700W/vùng', 'Mặt kính', 'Schott Ceran (Đức)', 'Mâm từ', 'EGO (Đức)', 'Bảo hành', '3 năm')
  ),
  (
    'Bếp từ Đức DUSLER DLE 795LX cao cấp, mặt kính Schott Ceran, mâm từ EGO Đức',
    'bep-tu-dusler-dle-795lx',
    'DUSLER-DLE-795LX',
    2, 2,
    'Bếp từ đơn Dusler DLE 795LX nhập khẩu Đức, thiết kế mỏng gọn, mặt kính Schott Ceran cao cấp.',
    '<h3>Thiết kế mỏng gọn, lắp âm bàn bếp</h3><p>Kích thước nhỏ gọn, phù hợp với không gian bếp nhỏ hoặc bếp phụ.</p><h3>Mặt kính Schott Ceran cao cấp</h3><p>Bền bỉ, dễ vệ sinh, chịu nhiệt tốt.</p>',
    8500000, 12000000, 5500000,
    20, 5, 4.5, 4,
    true, false, true,
    'Bếp từ Dusler DLE 795LX - Bếp Thái',
    'Bếp từ đơn Dusler DLE 795LX mặt kính Schott Ceran, mâm từ EGO Đức.',
    JSON_OBJECT('Công suất', '3700W', 'Mặt kính', 'Schott Ceran (Đức)', 'Mâm từ', 'EGO (Đức)', 'Loại', 'Bếp đơn', 'Bảo hành', '3 năm')
  ),
  (
    'Bếp Nhật Yamato YMT-522ST Cao Cấp, kim sa đen tinh vân, công suất cực lớn 5200W, Bụng nhựa, bo viền nhôm Anode kháng từ',
    'bep-tu-yamato-ymt-522st',
    'YAMATO-YMT-522ST',
    3, 2,
    'Bếp từ đôi Yamato YMT-522ST cao cấp, mặt kính kim sa đen tinh vân sang trọng, công suất khủng 5200W, bo viền nhôm Anode kháng từ.',
    '<h3>Mặt kính kim sa đen tinh vân sang trọng</h3><p>Thiết kế độc đáo với hiệu ứng kim sa đen tinh vân, tạo điểm nhấn sang trọng cho không gian bếp.</p><h3>Công suất khủng 5200W</h3><p>Công suất lớn nhất phân khúc, đảm bảo nấu ăn cực nhanh.</p><h3>Bo viền nhôm Anode kháng từ</h3><p>Chất liệu nhôm Anode cao cấp, kháng từ tốt, bền đẹp theo thời gian.</p>',
    10700000, 15000000, 7000000,
    30, 9, 4.8, 7,
    true, true, true,
    'Bếp từ Yamato YMT-522ST - Bếp Thái',
    'Bếp từ Yamato YMT-522ST kim sa đen tinh vân, công suất 5200W, bo viền nhôm Anode.',
    JSON_OBJECT('Công suất', '5200W', 'Mặt kính', 'Kim sa đen tinh vân', 'Viền', 'Nhôm Anode kháng từ', 'Số vùng nấu', '2', 'Bảo hành', '2 năm')
  ),
  (
    'Bếp Nhật Yamato IHC-Y399 cao cấp mặt kính NEG, Autolock, An toàn tuyệt đối, công suất 3000W/vùng chạy tản nhiệt ly tâm',
    'bep-tu-yamato-ihc-y399',
    'YAMATO-IHC-Y399',
    3, 2,
    'Bếp từ đôi Yamato IHC-Y399 mặt kính NEG cao cấp, tính năng Autolock an toàn, tản nhiệt ly tâm hiệu quả.',
    '<h3>Mặt kính NEG cao cấp</h3><p>Mặt kính NEG nhập khẩu, độ bền cao, chịu nhiệt tốt.</p><h3>Tính năng Autolock - An toàn tuyệt đối</h3><p>Tự động khóa bảng điều khiển khi không sử dụng, an toàn cho trẻ em.</p><h3>Tản nhiệt ly tâm hiệu quả</h3><p>Hệ thống tản nhiệt ly tâm giúp máy hoạt động ổn định, tăng tuổi thọ.</p>',
    17500000, 24000000, 12000000,
    12, 2, 4.7, 5,
    true, false, false,
    'Bếp từ Yamato IHC-Y399 - Bếp Thái',
    'Bếp từ Yamato IHC-Y399 mặt kính NEG, Autolock, công suất 3000W/vùng.',
    JSON_OBJECT('Công suất', '3000W/vùng', 'Mặt kính', 'NEG', 'Tính năng', 'Autolock', 'Tản nhiệt', 'Ly tâm', 'Bảo hành', '2 năm')
  ),
  (
    'Chậu rửa bát 1 hố thương hiệu Ý Nobinox Liken NL780 - Bảo hành 10 năm',
    'chau-rua-bat-nobinox-nl780',
    'NOBINOX-NL780',
    4, 3,
    'Chậu rửa bát 1 hố Nobinox NL780 inox 304 POSCO cao cấp nhập khẩu từ Ý, bề mặt vân siêu mịn, bảo hành 10 năm.',
    '<h3>Inox 304 POSCO cao cấp</h3><p>Chất liệu inox 304 POSCO nhập khẩu từ Hàn Quốc, chống rỉ sét tuyệt đối, bền bỉ hàng chục năm.</p><h3>Bề mặt vân siêu mịn</h3><p>Bề mặt được xử lý vân siêu mịn, dễ vệ sinh, không bám bẩn.</p><h3>Bảo hành 10 năm</h3><p>Chính sách bảo hành dài nhất trong phân khúc chậu rửa.</p>',
    5060000, 7000000, 3200000,
    40, 5, 4.6, 6,
    true, false, false,
    'Chậu rửa Nobinox NL780 - Bếp Thái',
    'Chậu rửa bát 1 hố Nobinox NL780 inox 304 POSCO, bảo hành 10 năm.',
    JSON_OBJECT('Chất liệu', 'Inox 304 POSCO', 'Số hố', '1', 'Bề mặt', 'Vân siêu mịn', 'Bảo hành', '10 năm', 'Xuất xứ', 'Ý')
  ),
  (
    'Chậu Nobinox Liken NL725D inox vân siêu mịn cao cấp, Inox 304 POSCO',
    'chau-rua-nobinox-nl725d',
    'NOBINOX-NL725D',
    4, 3,
    'Chậu rửa đôi Nobinox NL725D inox 304 POSCO, bề mặt vân siêu mịn, thiết kế sang trọng.',
    '<h3>Chậu đôi tiện lợi</h3><p>Thiết kế 2 hố giúp phân chia khu vực rửa và ngâm thực phẩm hiệu quả.</p><h3>Inox 304 POSCO cao cấp</h3><p>Chất liệu cao cấp, chống rỉ sét, bền đẹp lâu dài.</p>',
    5300000, 7500000, 3400000,
    35, 3, 4.5, 4,
    true, false, false,
    'Chậu rửa Nobinox NL725D - Bếp Thái',
    'Chậu rửa đôi Nobinox NL725D inox 304 POSCO vân siêu mịn cao cấp.',
    JSON_OBJECT('Chất liệu', 'Inox 304 POSCO', 'Số hố', '2', 'Bề mặt', 'Vân siêu mịn', 'Bảo hành', '10 năm', 'Xuất xứ', 'Ý')
  ),
  (
    'Vòi rửa bát Nobinox Ý NX202 cao cấp, inox 304, chống rỉ sét',
    'voi-rua-bat-nobinox-nx202',
    'NOBINOX-NX202',
    4, 4,
    'Vòi rửa bát Nobinox NX202 inox 304 cao cấp nhập khẩu từ Ý, thiết kế sang trọng, chống rỉ sét tuyệt đối.',
    '<h3>Inox 304 cao cấp nhập khẩu Ý</h3><p>Chất liệu inox 304 nguyên chất, không bị oxy hóa hay rỉ sét theo thời gian.</p><h3>Thiết kế sang trọng</h3><p>Đường nét thiết kế tinh tế, phù hợp với mọi phong cách bếp hiện đại.</p>',
    2900000, 4000000, 1800000,
    50, 10, 4.7, 9,
    true, false, true,
    'Vòi rửa bát Nobinox NX202 - Bếp Thái',
    'Vòi rửa bát Nobinox NX202 inox 304 cao cấp nhập khẩu Ý.',
    JSON_OBJECT('Chất liệu', 'Inox 304', 'Xuất xứ', 'Ý', 'Bảo hành', '5 năm')
  ),
  (
    'Chậu rửa chén YMT-628 inox 304 Yamato Cao Cấp',
    'chau-rua-chen-yamato-ymt-628',
    'YAMATO-YMT-628',
    3, 3,
    'Chậu rửa chén Yamato YMT-628 inox 304 cao cấp, thiết kế hiện đại, bền bỉ.',
    '<h3>Inox 304 cao cấp</h3><p>Chất liệu inox 304 nguyên chất, chống rỉ sét, bền đẹp.</p><h3>Thiết kế hiện đại</h3><p>Phù hợp với không gian bếp hiện đại, sang trọng.</p>',
    4700000, 6500000, 3000000,
    28, 4, 4.4, 3,
    true, false, false,
    'Chậu rửa Yamato YMT-628 - Bếp Thái',
    'Chậu rửa chén Yamato YMT-628 inox 304 cao cấp.',
    JSON_OBJECT('Chất liệu', 'Inox 304', 'Số hố', '2', 'Bảo hành', '5 năm')
  ),
  (
    'Bộ nồi Đức Dusler cao cấp 5 món DUSLER DL12138R-9',
    'bo-noi-dusler-dl12138r-9',
    'DUSLER-DL12138R-9',
    2, 5,
    'Bộ nồi cao cấp 5 món Dusler DL12138R-9 nhập khẩu từ Đức, chất liệu cao cấp, phù hợp với mọi loại bếp.',
    '<h3>Bộ 5 món đầy đủ</h3><p>Bao gồm đầy đủ các kích cỡ nồi phù hợp cho mọi nhu cầu nấu ăn của gia đình.</p><h3>Chất liệu cao cấp nhập khẩu Đức</h3><p>Chất liệu bền bỉ, an toàn thực phẩm, phù hợp với mọi loại bếp kể cả bếp từ.</p><h3>Tương thích mọi loại bếp</h3><p>Sử dụng được trên bếp từ, bếp gas, bếp hồng ngoại.</p>',
    1650000, 2500000, 1000000,
    60, 10, 4.6, 7,
    true, false, false,
    'Bộ nồi Dusler 5 món - Bếp Thái',
    'Bộ nồi Dusler DL12138R-9 cao cấp 5 món nhập khẩu Đức.',
    JSON_OBJECT('Số món', '5', 'Chất liệu', 'Thép không gỉ cao cấp', 'Xuất xứ', 'Đức', 'Tương thích', 'Mọi loại bếp', 'Bảo hành', '2 năm')
  )
`);

// ─── Product Images (placeholder URLs) ───────────────────────────────────────
await conn.execute(`INSERT IGNORE INTO product_images (productId, url, altText, sortOrder) VALUES
  (1, 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600', 'Máy hút mùi Fudeer X9 Turbo', 0),
  (1, 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600&q=80', 'Máy hút mùi X9 Turbo góc 2', 1),
  (2, 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600', 'Máy hút mùi Fudeer T8 Turbo', 0),
  (3, 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600', 'Bếp từ Dusler 8806plus', 0),
  (4, 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600', 'Bếp từ Dusler DLS 662EU', 0),
  (5, 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600', 'Bếp từ Dusler DLE 795LX', 0),
  (6, 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600', 'Bếp từ Yamato YMT-522ST', 0),
  (7, 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600', 'Bếp từ Yamato IHC-Y399', 0),
  (8, 'https://images.unsplash.com/photo-1584622781867-1c5fe959b76e?w=600', 'Chậu rửa Nobinox NL780', 0),
  (9, 'https://images.unsplash.com/photo-1584622781867-1c5fe959b76e?w=600', 'Chậu rửa Nobinox NL725D', 0),
  (10, 'https://images.unsplash.com/photo-1584622781867-1c5fe959b76e?w=600', 'Vòi rửa Nobinox NX202', 0),
  (11, 'https://images.unsplash.com/photo-1584622781867-1c5fe959b76e?w=600', 'Chậu rửa Yamato YMT-628', 0),
  (12, 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=600', 'Bộ nồi Dusler 5 món', 0)
`);

// ─── Product Reviews ──────────────────────────────────────────────────────────
await conn.execute(`INSERT IGNORE INTO product_reviews (productId, customerName, rating, comment, isVerified, isApproved) VALUES
  (1, 'Chị Lan A**', 5, 'Máy hút mùi rất mạnh, hút sạch hoàn toàn mùi bếp. Tính năng tự làm sạch rất tiện lợi, không cần vệ sinh thủ công. Giao hàng nhanh, nhân viên tư vấn nhiệt tình!', true, true),
  (1, 'Anh Minh T**', 5, 'Sản phẩm chất lượng cao, thân Inox bóng đẹp. Lắp đặt nhanh gọn, hoạt động êm ái. Rất hài lòng với sản phẩm này.', true, true),
  (1, 'Chị Hoa N**', 4, 'Máy hút tốt, thiết kế đẹp. Chỉ hơi tiếc là giá hơi cao nhưng xứng đáng với chất lượng.', true, true),
  (2, 'Anh Đức P**', 5, 'T8 Turbo là siêu phẩm! Hút cực mạnh, tự làm sạch hoàn toàn. Nhà bếp luôn thơm thoáng. Cực kỳ hài lòng!', true, true),
  (2, 'Chị Mai L**', 5, 'Mua về dùng được 3 tháng rồi, chất lượng tuyệt vời. Máy hoạt động ổn định, không có tiếng ồn lớn.', true, true),
  (3, 'Anh Hùng V**', 5, 'Bếp từ Dusler 8806plus cực kỳ chất lượng. Mặt kính Schott Ceran rất bền, nấu ăn nhanh hơn hẳn. Bảo hành 5 năm rất yên tâm.', true, true),
  (3, 'Chị Thu H**', 4, 'Sản phẩm tốt, thiết kế đẹp. Nấu ăn nhanh, tiết kiệm điện. Nhân viên lắp đặt chuyên nghiệp.', true, true),
  (6, 'Anh Tùng B**', 5, 'Yamato YMT-522ST thiết kế cực đẹp với mặt kính kim sa đen. Công suất 5200W nấu rất nhanh. Rất ưng ý!', true, true),
  (8, 'Chị Linh K**', 5, 'Chậu rửa Nobinox chất lượng cao, inox dày dặn, không bị rỉ sét. Bảo hành 10 năm rất yên tâm.', true, true),
  (10, 'Anh Nam Q**', 5, 'Vòi rửa Nobinox đẹp, chắc chắn. Nước chảy mạnh đều. Lắp đặt dễ dàng.', true, true)
`);

// ─── Customers ────────────────────────────────────────────────────────────────
await conn.execute(`INSERT IGNORE INTO customers (name, phone, email, address, city, totalOrders, totalSpent, source) VALUES
  ('Nguyễn Thị Lan', '0912345678', 'lan.nguyen@gmail.com', '15 Đường Lê Lợi, Phường Trung Thành', 'Thái Nguyên', 3, 18900000, 'tiktok'),
  ('Trần Văn Minh', '0987654321', 'minh.tran@gmail.com', '42 Đường Hoàng Văn Thụ', 'Thái Nguyên', 2, 12500000, 'facebook'),
  ('Lê Thị Hoa', '0965432109', null, '8 Ngõ 5, Phường Phan Đình Phùng', 'Thái Nguyên', 1, 5600000, 'tiktok'),
  ('Phạm Văn Đức', '0934567890', 'duc.pham@gmail.com', '120 Đường Cách Mạng Tháng 8', 'Thái Nguyên', 4, 45000000, 'website'),
  ('Hoàng Thị Mai', '0978901234', null, '33 Đường Bắc Kạn', 'Thái Nguyên', 2, 16000000, 'zalo'),
  ('Vũ Thị Thu', '0956789012', 'thu.vu@gmail.com', '7 Đường Minh Cầu', 'Thái Nguyên', 1, 10045000, 'shopee'),
  ('Đặng Văn Hùng', '0923456789', null, '55 Phố Bến Oánh', 'Thái Nguyên', 3, 32000000, 'tiktok'),
  ('Bùi Thị Linh', '0945678901', 'linh.bui@gmail.com', '18 Đường Lương Ngọc Quyến', 'Thái Nguyên', 2, 8900000, 'facebook')
`);

// ─── Vouchers ─────────────────────────────────────────────────────────────────
await conn.execute(`INSERT IGNORE INTO vouchers (code, type, value, minOrderAmount, maxDiscount, usageLimit, description) VALUES
  ('BEPTHAI10', 'discount_percent', 10, 2000000, 500000, 100, 'Giảm 10% tối đa 500K cho đơn từ 2 triệu'),
  ('FREESHIP', 'free_shipping', 0, 1000000, null, 200, 'Miễn phí vận chuyển cho đơn từ 1 triệu'),
  ('GIAM200K', 'discount_amount', 200000, 3000000, null, 50, 'Giảm thẳng 200K cho đơn từ 3 triệu'),
  ('MEGA15', 'discount_percent', 15, 5000000, 1000000, 30, 'Mega sale giảm 15% tối đa 1 triệu cho đơn từ 5 triệu'),
  ('NEWCUS', 'discount_percent', 5, 0, 300000, 500, 'Ưu đãi 5% cho khách hàng mới')
`);

// ─── Flash Sales ──────────────────────────────────────────────────────────────
await conn.execute(`INSERT IGNORE INTO flash_sales (name, type, discountPercent, startDate, endDate, isActive, productIds) VALUES
  ('Flash Sale Cuối Tuần', 'flash_sale', 20, NOW(), DATE_ADD(NOW(), INTERVAL 2 DAY), true, JSON_ARRAY(1, 2, 3)),
  ('Mega Sale Tháng 7', 'mega_sale', 25, NOW(), DATE_ADD(NOW(), INTERVAL 7 DAY), true, JSON_ARRAY(1, 2, 3, 6, 7))
`);

// ─── Staff ────────────────────────────────────────────────────────────────────
await conn.execute(`INSERT IGNORE INTO staff (name, phone, affiliateCode, totalOrders, totalRevenue, commission) VALUES
  ('Dũng Trịnh Văn', '0966388746', 'DUNG-BT', 9, 95000000, 5.00),
  ('Thái Oanh Bếp', '0912000001', 'OANH-BT', 7, 72000000, 5.00),
  ('Anh Nam', '0912000002', 'NAM-BT', 6, 58000000, 4.50),
  ('Thái Hợi Bếp', '0912000003', 'HOI-BT', 6, 55000000, 4.50),
  ('Thái Phương Bếp', '0912000004', 'PHUONG-BT', 6, 52000000, 4.50),
  ('Thái Hoàng Bếp', '0912000005', 'HOANG-BT', 5, 48000000, 4.00),
  ('Thái Vũ Bếp', '0912000006', 'VU-BT', 5, 45000000, 4.00),
  ('Thái Anh Bếp', '0912000007', 'ANH-BT', 3, 28000000, 4.00)
`);

// ─── Orders ───────────────────────────────────────────────────────────────────
await conn.execute(`INSERT IGNORE INTO orders (orderCode, customerId, customerName, customerPhone, shippingAddress, shippingCity, subtotal, shippingFee, discount, total, paymentMethod, paymentStatus, orderStatus, source, staffId) VALUES
  ('BT-2026-001', 1, 'Nguyễn Thị Lan', '0912345678', '15 Đường Lê Lợi, Phường Trung Thành', 'Thái Nguyên', 5600000, 0, 0, 5600000, 'cod', 'paid', 'delivered', 'tiktok-personal', 1),
  ('BT-2026-002', 2, 'Trần Văn Minh', '0987654321', '42 Đường Hoàng Văn Thụ', 'Thái Nguyên', 6200000, 0, 620000, 5580000, 'momo', 'paid', 'delivered', 'facebook', 2),
  ('BT-2026-003', 4, 'Phạm Văn Đức', '0934567890', '120 Đường Cách Mạng Tháng 8', 'Thái Nguyên', 10045000, 0, 0, 10045000, 'vnpay', 'paid', 'delivered', 'website', 1),
  ('BT-2026-004', 7, 'Đặng Văn Hùng', '0923456789', '55 Phố Bến Oánh', 'Thái Nguyên', 10700000, 0, 0, 10700000, 'cod', 'pending', 'confirmed', 'tiktok-personal', 3),
  ('BT-2026-005', 5, 'Hoàng Thị Mai', '0978901234', '33 Đường Bắc Kạn', 'Thái Nguyên', 16500000, 0, 1650000, 14850000, 'credit_card', 'paid', 'shipping', 'facebook', 2),
  ('BT-2026-006', 3, 'Lê Thị Hoa', '0965432109', '8 Ngõ 5, Phường Phan Đình Phùng', 'Thái Nguyên', 5600000, 0, 280000, 5320000, 'momo', 'paid', 'delivered', 'tiktok-personal', 4),
  ('BT-2026-007', 6, 'Vũ Thị Thu', '0956789012', '7 Đường Minh Cầu', 'Thái Nguyên', 10045000, 0, 0, 10045000, 'vnpay', 'paid', 'delivered', 'shopee', 1),
  ('BT-2026-008', 8, 'Bùi Thị Linh', '0945678901', '18 Đường Lương Ngọc Quyến', 'Thái Nguyên', 5060000, 30000, 0, 5090000, 'cod', 'pending', 'pending', 'zalo', 5)
`);

// ─── Order Items ──────────────────────────────────────────────────────────────
await conn.execute(`INSERT IGNORE INTO order_items (orderId, productId, productName, quantity, price, originalPrice) VALUES
  (1, 1, 'Máy hút mùi Fudeer X9 Turbo thân Inox, lực hút 2600m³/h', 1, 5600000, 7500000),
  (2, 2, 'Máy hút mùi Fudeer T8 Turbo công suất 2600m³/h', 1, 6200000, 8500000),
  (3, 3, 'Bếp từ Dusler 8806plus cao cấp, bảo hành 5 năm', 1, 10045000, 14000000),
  (4, 6, 'Bếp Nhật Yamato YMT-522ST Cao Cấp, công suất 5200W', 1, 10700000, 15000000),
  (5, 4, 'Bếp từ Đức DUSLER DLS 662EU mặt kính Schott Ceran', 1, 16500000, 22000000),
  (6, 1, 'Máy hút mùi Fudeer X9 Turbo thân Inox, lực hút 2600m³/h', 1, 5600000, 7500000),
  (7, 3, 'Bếp từ Dusler 8806plus cao cấp, bảo hành 5 năm', 1, 10045000, 14000000),
  (8, 8, 'Chậu rửa bát 1 hố Nobinox Liken NL780', 1, 5060000, 7000000)
`);

// ─── Pixel Settings ───────────────────────────────────────────────────────────
await conn.execute(`INSERT IGNORE INTO pixel_settings (platform, isActive) VALUES
  ('tiktok', false),
  ('facebook', false),
  ('google_ads', false)
`);

// ─── Sheets Sync Config ───────────────────────────────────────────────────────
await conn.execute(`INSERT IGNORE INTO sheets_sync_config (syncOrders, syncCustomers, syncProducts, isActive) VALUES
  (true, true, true, false)
`);

console.log("✅ Seed data inserted successfully!");
await conn.end();
