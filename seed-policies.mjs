import { createConnection } from "mysql2/promise";

const conn = await createConnection(process.env.DATABASE_URL);

const policies = [
  {
    title: "Chính sách vận chuyển",
    slug: "chinh-sach-van-chuyen",
    content: `Bếp Thái áp dụng miễn phí vận chuyển cho đơn hàng từ 1.000.000đ trở lên trong phạm vi nội thành Thái Nguyên và Bắc Giang.

Đơn hàng dưới 1.000.000đ: phí vận chuyển từ 20.000đ – 50.000đ tùy khu vực.

Thời gian giao hàng: 1–2 ngày làm việc trong nội thành, 2–5 ngày với tỉnh thành khác.

Bếp Thái hợp tác với các đơn vị vận chuyển uy tín: Giao Hàng Nhanh, Giao Hàng Tiết Kiệm, J&T Express.

Khách hàng có thể theo dõi đơn hàng qua mã vận đơn được gửi qua SMS/Zalo sau khi đơn được xác nhận.`,
  },
  {
    title: "Chính sách kiểm hàng",
    slug: "chinh-sach-kiem-hang",
    content: `Bếp Thái cho phép khách hàng kiểm tra hàng hóa trước khi thanh toán.

Quy trình kiểm hàng:
1. Khách hàng kiểm tra tình trạng bao bì, nhãn mác sản phẩm
2. Bật nguồn kiểm tra chức năng cơ bản của thiết bị
3. Xác nhận đúng sản phẩm đã đặt (model, màu sắc, phụ kiện đi kèm)

Nếu phát hiện sản phẩm bị lỗi hoặc không đúng mô tả, khách hàng có quyền từ chối nhận hàng ngay lập tức.

Bếp Thái cam kết 100% hàng chính hãng, có tem nhãn đầy đủ.`,
  },
  {
    title: "Chính sách bảo mật",
    slug: "chinh-sach-bao-mat",
    content: `Bếp Thái cam kết bảo mật thông tin cá nhân của khách hàng.

Thông tin thu thập: Họ tên, số điện thoại, địa chỉ giao hàng phục vụ mục đích xử lý đơn hàng.

Bếp Thái không chia sẻ thông tin khách hàng cho bên thứ ba ngoại trừ đơn vị vận chuyển (chỉ cung cấp tên và địa chỉ giao hàng).

Khách hàng có quyền yêu cầu xóa thông tin cá nhân bất kỳ lúc nào bằng cách liên hệ hotline 0336.419.000.

Dữ liệu được bảo vệ bằng mã hóa SSL và lưu trữ trên hệ thống bảo mật.`,
  },
  {
    title: "Chính sách bảo hành",
    slug: "chinh-sach-bao-hanh",
    content: `Bếp Thái cung cấp dịch vụ bảo hành tận nhà cho toàn bộ sản phẩm.

Thời gian bảo hành:
- Máy hút mùi: 24 tháng
- Bếp từ, bếp gas: 24 tháng
- Chậu rửa inox: 12 tháng
- Nồi và bộ nồi: 12 tháng

Phạm vi bảo hành: Lỗi kỹ thuật từ nhà sản xuất, hỏng hóc trong quá trình sử dụng bình thường.

Không bảo hành: Hư hỏng do va đập, cháy nổ, sử dụng sai cách, tự ý sửa chữa.

Để yêu cầu bảo hành, liên hệ CSKH: 0208.628.2102 (8h00 – 21h30).`,
  },
  {
    title: "Chính sách đổi trả hàng",
    slug: "chinh-sach-doi-tra-hang",
    content: `Bếp Thái chấp nhận đổi trả trong vòng 7 ngày kể từ ngày nhận hàng.

Điều kiện đổi trả:
- Sản phẩm còn nguyên vẹn, chưa qua sử dụng (trừ trường hợp lỗi kỹ thuật)
- Còn đầy đủ bao bì, phụ kiện, hóa đơn mua hàng
- Sản phẩm bị lỗi kỹ thuật từ nhà sản xuất

Quy trình đổi trả:
1. Liên hệ hotline 0336.419.000 để thông báo
2. Gửi ảnh/video sản phẩm lỗi qua Zalo
3. Nhân viên xác nhận và hẹn lịch thu hồi
4. Đổi sản phẩm mới hoặc hoàn tiền trong 3–5 ngày làm việc

Bếp Thái chịu toàn bộ chi phí vận chuyển trong trường hợp lỗi từ phía shop.`,
  },
  {
    title: "Chính sách thanh toán",
    slug: "chinh-sach-thanh-toan",
    content: `Bếp Thái hỗ trợ đa dạng phương thức thanh toán:

1. Thanh toán khi nhận hàng (COD): Áp dụng toàn quốc
2. Chuyển khoản ngân hàng: Xác nhận đơn sau khi nhận được chuyển khoản
3. Ví điện tử MoMo: Quét mã QR hoặc số điện thoại 0336.419.000
4. VNPay: Thanh toán qua cổng VNPay, hỗ trợ thẻ ATM/Visa/Master
5. Thẻ tín dụng: Visa, Mastercard, JCB
6. Trả góp 0%: Hỗ trợ trả góp qua Home Credit, FE Credit cho đơn từ 3.000.000đ

Thông tin chuyển khoản:
Ngân hàng: Vietcombank
Số tài khoản: 1234567890
Chủ tài khoản: CÔNG TY TNHH THƯƠNG MẠI BẾP THÁI
Nội dung: [Mã đơn hàng] + [Họ tên]`,
  },
];

for (const p of policies) {
  await conn.execute(
    `INSERT INTO posts (title, slug, content, isPublished, createdAt, updatedAt)
     VALUES (?, ?, ?, 1, NOW(), NOW())
     ON DUPLICATE KEY UPDATE content=VALUES(content), title=VALUES(title)`,
    [p.title, p.slug, p.content]
  );
  console.log("Seeded:", p.slug);
}

await conn.end();
console.log("Done! 6 policy pages seeded.");
