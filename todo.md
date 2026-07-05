# Bếp Thái E-commerce — TODO

## Phase 2: Schema CSDL & Dữ liệu mẫu
- [x] Thiết kế và migrate schema: categories, brands, products, product_images, product_attributes, product_reviews, orders, order_items, customers, vouchers, flash_sales, affiliates, pixel_settings
- [x] Seed dữ liệu mẫu thực tế: Máy hút mùi X9 Turbo, Fudeer T8, Bếp từ Dusler, Yamato, Chậu rửa Nobinox, Nồi Dusler

## Phase 3: Storefront (Mobile-first, TikTok Shop style)
- [x] Trang chủ: shop header (tên, sao, đã bán, voucher), nav, tab lọc sản phẩm, thẻ sản phẩm
- [x] Trang chi tiết sản phẩm: gallery ảnh, badge flash sale, tab (Tổng quan/Đánh giá/Mô tả/Đề xuất), khu vực review
- [x] Trang danh mục sản phẩm với bộ lọc
- [x] Giỏ hàng: thêm/xóa sản phẩm, nhập voucher
- [x] Trang thanh toán: VNPay, Momo, thẻ tín dụng, trả góp, voucher vận chuyển
- [x] Trang xác nhận đơn hàng thành công
- [x] Trang tra cứu đơn hàng cho khách

## Phase 4: Admin Panel
- [x] Dashboard admin: thống kê doanh thu, đơn hàng, top sản phẩm, nguồn đơn, hiệu suất nhân viên
- [x] Quản lý sản phẩm: danh sách, thêm/sửa/xóa, upload ảnh
- [x] Quản lý thương hiệu, danh mục, thẻ, thuộc tính (UI placeholder)
- [x] Quản lý đánh giá sản phẩm (UI placeholder)
- [x] Quản lý đơn hàng: danh sách, chi tiết, cập nhật trạng thái
- [x] Quản lý khách hàng: danh sách, chi tiết lịch sử mua
- [x] Quản lý nhân viên / affiliate
- [x] Portal nhân viên (/nhan-vien/portal)
- [x] Trang đăng nhập nhân viên (/nhan-vien/dang-nhap)
- [x] Hệ thống affiliate (link chia sẻ)
- [x] Quản lý khuyến mãi: Flash sale, Mega sale, voucher vận chuyển, voucher giảm giá
- [x] Quản lý bài viết (blog) (UI placeholder)
- [x] Báo cáo tổng quan: doanh thu, đơn hàng, top sản phẩm, nguồn đơn, nhân viên

## Phase 5: Tích hợp nâng cao
- [x] Pixel tracking: TikTok Pixel, Facebook Pixel, Google Ads (cài đặt qua admin UI)
- [x] Cấu hình Google Sheets sync qua admin UI
- [x] Scheduled endpoint /api/scheduled/sheets-sync (sẵn sàng sau khi deploy)
- [x] Thông báo tự động cho chủ shop: đơn mới, thay đổi trạng thái
- [x] Thông báo khi có đánh giá mới (xử lý qua endpoint review)
- [x] SEO: meta tags, Open Graph cho sản phẩm

## Phase 6: Hoàn thiện
- [x] Vitest tests cho auth router
- [x] Responsive mobile-first
- [x] Checkpoint và bàn giao

## Đăng nhập / Đăng ký (bổ sung)
- [x] Trang đăng nhập/đăng ký khách hàng (số điện thoại + họ tên)
- [x] Nút đăng nhập/tài khoản trên header storefront
- [x] Trang tài khoản khách hàng (lịch sử đơn hàng)
- [x] Cải thiện màn hình đăng nhập admin với hướng dẫn rõ ràng

## Portal Nhân viên (bổ sung)
- [x] Bảng staff đã có cột phone (kiểm tra thực tế)
- [x] API đăng nhập nhân viên bằng số điện thoại + mã affiliate
- [x] Trang đăng nhập nhân viên (/nhan-vien/dang-nhap)
- [x] Portal nhân viên: dashboard hoa hồng, danh sách đơn hàng của mình
- [x] Link chia sẻ affiliate cá nhân
- [x] Admin có thể xem/quản lý nhân viên từ trang /admin/nhan-vien

## Footer & Trang chính sách (bổ sung)
- [x] Footer component với thông tin công ty, chính sách, mạng xã hội, logo Bộ Công Thương
- [x] Seed 6 bài viết chính sách mặc định (vận chuyển, kiểm hàng, bảo mật, bảo hành, đổi trả, thanh toán)
- [x] Trang hiển thị bài viết/chính sách (/bai-viet/:slug)
- [x] Tích hợp footer vào Home (các trang khác đã có footer riêng)

## Video TikTok nhà sáng tạo (bổ sung)
- [x] Thêm cột video_urls (JSON array) vào bảng products trong DB
- [x] Thêm API endpoint cập nhật video_urls cho sản phẩm
- [x] Admin: thêm UI nhập/xóa link TikTok trong trang chỉnh sửa sản phẩm
- [x] Storefront: hiển thị video TikTok nhúng trong ProductDetail (phần ảnh/video nhà sáng tạo)
- [x] Hỗ trợ extract TikTok video ID từ link đầy đủ

## Đăng nhập username/password & Google Sheets sync (bổ sung)
- [x] DB: thêm cột username, password_hash vào bảng staff (hoặc bảng riêng)
- [x] API: staff.loginWithPassword — xác thực username + password, set session cookie
- [x] API: admin.staff.setPassword — admin đặt mật khẩu cho nhân viên
- [x] Frontend: cập nhật trang /nhan-vien/dang-nhap thêm tab đăng nhập bằng username/password
- [x] Admin Nhân viên: thêm UI đặt username và mật khẩu cho từng nhân viên
- [x] Google Sheets: tích hợp Google Sheets API (service account credentials)
- [x] Google Sheets: sync sản phẩm (tên, giá, tồn kho, đã bán)
- [x] Google Sheets: sync đơn hàng (mã đơn, khách, sản phẩm, tổng tiền, trạng thái)
- [x] Admin: nút "Đồng bộ Google Sheets" với trạng thái và thời gian sync gần nhất

## Trang đăng nhập chung (bổ sung)
- [x] DB: thêm cột password_hash vào bảng customers
- [x] DB helper: getCustomerByPhoneWithPassword, updateCustomerPassword
- [x] API: auth.loginUnified — nhận phone+password, kiểm tra admin/staff/customer, trả về role+redirectTo
- [x] Trang /dang-nhap: form SĐT + mật khẩu, gọi loginUnified, redirect đúng role
- [x] App.tsx: route /dang-nhap trỏ tới UnifiedLoginPage thay vì CustomerLogin
- [x] StorefrontHeader: icon người dùng link tới /dang-nhap (đã đúng)

## Upload ảnh sản phẩm (bổ sung)
- [x] API: products.uploadImage — nhận base64/multipart, lưu S3, trả về URL
- [x] Admin: UI upload ảnh thực (chọn file, preview, xóa, sắp xếp thứ tự)
- [x] Admin: lưu danh sách URL ảnh vào product_images khi save sản phẩm

## Google Drive Backup (bổ sung)
- [x] Tạo thư mục Bepthaimall trên Google Drive
- [x] Tạo Google Spreadsheet "Bepthaimall - Dữ liệu website" trong thư mục đó
- [x] Cập nhật sheets.ts: sync đơn hàng, khách hàng, sản phẩm, tồn kho đầy đủ cột
- [x] Lưu sheetId vào DB config và bật đồng bộ tự động hàng ngày
- [x] Admin UI: nút "Backup ngay" + hiển thị trạng thái lần sync cuối

## Backup tự động 3 lần/ngày (bổ sung)
- [x] Thêm Express handler /api/scheduled/backup-sheets trong server/_core/index.ts
- [ ] Tạo 3 Heartbeat jobs: 12:00, 18:00, 23:00 (giờ VN = UTC+7: 05:00, 11:00, 16:00 UTC)
- [ ] Lưu task_uid vào DB config để quản lý sau

## 6 tính năng từ PDF ý tưởng thiết kế

### 1. Affiliate link nhân viên
- [x] DB: bảng affiliate_clicks (id, staff_id, product_id, visitor_id, ip, source, created_at)
- [x] DB: bảng affiliate_links (staff_id, product_id, slug, created_at)
- [x] API: tạo/lấy affiliate link theo staff+product
- [x] API: ghi nhận click khi khách truy cập link affiliate (/ref/:slug)
- [x] UI trang sản phẩm: hiển thị box affiliate link chỉ khi đăng nhập nhân viên

### 2. Lưu đăng nhập lâu + Admin sửa pass nhân viên
- [x] Cookie session: kéo dài maxAge lên 30 ngày
- [x] Admin: thêm form đổi mật khẩu nhân viên trong trang quản lý nhân viên

### 3. Video nhà sáng tạo play trong web
- [x] Trang sản phẩm: embed video TikTok/YouTube play inline (không redirect)
- [x] Dùng TikTok oEmbed hoặc YouTube iframe API

### 4. Dashboard nhân viên nâng cao
- [x] Thống kê lượt click từ link affiliate (theo ngày, theo sản phẩm)
- [x] Biểu đồ xếp hạng sản phẩm được xem nhiều nhất từ link của nhân viên
- [x] Biểu đồ bar chart click 7 ngày gần nhất trong dashboard nhân viên
- [x] Hiển thị nguồn click (trực tiếp, Facebook, TikTok, v.v.)

### 5. Dashboard admin nâng cao
- [x] Xếp hạng nhân viên affiliate (lượt xem + doanh số)
- [x] Nguồn truy cập sản phẩm: SEO vs nhân viên share
- [x] Top nhân viên: 2 chỉ số người xem và doanh số

### 6. Heartbeat backup tự động
- [ ] Tạo 3 Heartbeat jobs: 12:00, 18:00, 23:00 giờ VN (UTC: 05:00, 11:00, 16:00)
- [ ] Lưu task_uid vào DB config

## Hệ thống Attribution Affiliate 3 quy tắc
- [x] DB: thêm cột referred_by_staff_id vào bảng orders
- [x] DB: thêm cột referred_commission vào bảng orders (hoa hồng tính trên tổng đơn)
- [x] Backend /ref/:slug: set cookie bt_ref=staffId, maxAge 7 ngày (last-click ghi đè)
- [x] Backend checkout: đọc cookie bt_ref, gán referred_by_staff_id vào đơn, tính hoa hồng toàn giỏ
- [x] Quy tắc Affiliate > Ads: cookie bt_ref không bị xóa bởi UTM ads
- [x] Frontend: truyền ref cookie khi gọi API tạo đơn hàng
- [x] Admin Dashboard: bảng "Nguồn đơn từ nhân viên" — xếp hạng theo số đơn + doanh số
- [x] Portal nhân viên: hiển thị đơn hàng được gán (cross-sell included), nhãn Referral cho đơn last-click
- [ ] Tạo 3 Heartbeat jobs backup: 12:00, 18:00, 23:00 giờ VN (sau khi deploy)

## Sửa YouTube video upload (bổ sung)
- [x] Sửa validation trong AdminProducts: chấp nhận youtube.com/watch?v=, youtu.be/, youtube.com/shorts/
- [x] Cập nhật UI tab Video: đổi tên "Video TikTok" → "Video", hỗ trợ cả TikTok và YouTube
- [x] Icon hiển thị đúng theo platform (đỏ cho YouTube, đen cho TikTok)

## Sửa lỗi giao diện storefront (bổ sung)
- [x] Sửa bố cục desktop trang sản phẩm: các section Video/Đề xuất phải thẳng hàng với khối nội dung chính, không bị lệch toàn chiều rộng màn hình
- [x] Sửa card sản phẩm mobile: tên sản phẩm không bị mất chữ/cắt bất thường ở danh sách 2 cột
- [x] Rà soát lại chiều rộng wrapper storefront để desktop và mobile nhất quán giữa header, nội dung, video, đề xuất và footer
- [x] Kiểm tra lại bằng ảnh chụp desktop + mobile sau khi sửa

## Thanh toán QR ngân hàng (bổ sung)
- [ ] DB: thêm bảng settings lưu thông tin ngân hàng (bank_bin, account_number, account_name)
- [ ] Admin: trang cài đặt ngân hàng — nhập tên ngân hàng, số tài khoản, tên chủ tài khoản
- [ ] Cập nhật trang Checkout: chỉ còn 2 phương thức (Chuyển khoản QR / COD đặt cọc)
- [ ] Trang PaymentQR: hiển thị QR VietQR đúng số tiền đơn hàng + nội dung chuyển khoản (mã đơn)
- [ ] Trang PaymentCOD: hiển thị QR đặt cọc (đơn <10tr → 500K, đơn ≥10tr → 1tr) + hướng dẫn
- [ ] Sau khi đặt hàng → redirect sang trang thanh toán tương ứng với orderId
- [ ] Admin đơn hàng: hiển thị phương thức thanh toán và trạng thái đặt cọc

## Module Blog đầy đủ (bổ sung)
- [x] DB: thêm cột category vào bảng posts (đã có sẵn bảng posts)
- [x] Migrate DB schema
- [x] API: blog.list (public), blog.getBySlug (public), blog.adminList, blog.create, blog.update, blog.delete
- [x] Trang Admin Blog (/admin/bai-viet): danh sách, thêm/sửa/xóa bài viết với Markdown editor
- [x] Trang /blog: danh sách bài viết công khai, phân trang
- [x] Trang /blog/:slug: chi tiết bài viết với SEO meta tags động
- [x] Thêm link Blog vào navigation header storefront
- [x] Nhập sẵn 20 bài SEO Fudeer T8 Turbo theo lịch đăng (27/6 - 1/7/2026)

## CRM nội bộ — chăm sóc khách hàng (Tuần 1-4 theo spec)
- [x] DB: bảng crm_leads (khách hàng đang chăm), crm_interactions (lịch sử tương tác), crm_quick_replies (câu mẫu nhanh)
- [x] DB: mở rộng bảng staff — crmRole (sale/quan_ly/ceo), crmMinThreshold, crmTargetThreshold
- [x] API crm.*: myToday (3 nhóm ưu tiên), search, detail, create, logInteraction, quickReplies
- [x] API crm.* quản lý: managerList (filter theo sale/nguồn/trạng thái), stuckLeads, reassign, teamStaff, CRUD câu mẫu
- [x] API crm.ceoDashboard: doanh số theo ngày, tỉ lệ chốt theo nguồn/nhân viên so ngưỡng tối thiểu/mục tiêu
- [x] Trang Sale: /nhan-vien/khach-hang — "Khách của tôi hôm nay" (Cần follow-up/Khách mới/Đang chờ), tìm kiếm nhanh, FAB thêm khách
- [x] Thao tác nhanh trên thẻ khách: gọi trực tiếp, cập nhật 10 giây (loại tương tác, câu mẫu nhanh, trạng thái, hẹn follow-up)
- [x] Trang /nhan-vien/khach-hang/:id — hồ sơ khách đầy đủ + timeline lịch sử chăm sóc
- [x] Tự động nhắc: khách "Đang chăm" quá 3 ngày không cập nhật tự nổi lên nhóm "Cần follow-up hôm nay"
- [x] Trang quản lý /nhan-vien/khach-hang/quan-ly — xem toàn đội, chuyển khách, danh sách khách bị treo, quản lý câu mẫu
- [x] Trang CEO /nhan-vien/khach-hang/dashboard — doanh số, tỉ lệ chốt, hiệu suất từng sale so với ngưỡng
- [x] Admin Nhân viên: gán vai trò CRM (Sale/Quản lý/CEO) + ngưỡng doanh số tối thiểu/mục tiêu
- [ ] Nhắc follow-up qua push notification / Zalo OA thực sự (cần hạ tầng OA riêng, hiện tại nhắc bằng hiển thị nổi bật trong app)

## Blog nâng cao: chủ đề + tag sản phẩm (bổ sung)
- [x] Sửa lỗi Blog trống: fix timezone publishedAt dùng SQL NOW() thay vì new Date()
- [x] Thêm phân loại chủ đề (9 chủ đề) vào Blog công khai và Admin Blog
- [x] Thêm bảng post_products: gắn tag sản phẩm vào bài viết
- [x] API: blog.getPostProducts, blog.setPostProducts, blog.getByProduct
- [x] Admin Blog: UI gắn/gỡ sản phẩm khỏi bài viết (nút tag icon)
- [x] Trang chi tiết sản phẩm: hiển thị bài viết liên quan phía trước video nhà sáng tạo
