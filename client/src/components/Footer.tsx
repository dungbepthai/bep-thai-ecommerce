import { Link } from "wouter";
import { Phone, Mail, MapPin, Facebook, Youtube } from "lucide-react";

const POLICIES = [
  { label: "Chính sách vận chuyển", slug: "chinh-sach-van-chuyen" },
  { label: "Chính sách kiểm hàng", slug: "chinh-sach-kiem-hang" },
  { label: "Chính sách bảo mật", slug: "chinh-sach-bao-mat" },
  { label: "Chính sách bảo hành", slug: "chinh-sach-bao-hanh" },
  { label: "Chính sách đổi trả hàng", slug: "chinh-sach-doi-tra-hang" },
  { label: "Chính sách thanh toán", slug: "chinh-sach-thanh-toan" },
];

export default function Footer() {
  return (
    <footer className="bg-white border-t border-gray-100 mt-4 pb-20">
      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">

        {/* Row 1: 3 cột thông tin */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">

          {/* Cột 1: Hỗ trợ khách hàng */}
          <div>
            <h3 className="text-sm font-bold text-gray-800 mb-3">Hỗ trợ khách hàng</h3>
            <ul className="space-y-2">
              {POLICIES.map((p) => (
                <li key={p.slug}>
                  <Link href={`/bai-viet/${p.slug}`}>
                    <span className="text-xs text-[#ff2d55] hover:underline cursor-pointer">
                      {p.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Cột 2: Thông tin công ty */}
          <div>
            <h3 className="text-sm font-bold text-gray-800 mb-3">Thông tin</h3>
            <div className="space-y-2 text-xs text-gray-600">
              <p className="font-semibold text-gray-800">CÔNG TY TNHH THƯƠNG MẠI BẾP THÁI</p>
              <p className="text-gray-500">MS: 4601657044</p>
              <div className="flex gap-1.5">
                <MapPin className="w-3.5 h-3.5 mt-0.5 text-gray-400 shrink-0" />
                <p><span className="font-medium">Thái Nguyên:</span> 102 Cách Mạng Tháng 8 – TP Thái Nguyên</p>
              </div>
              <div className="flex gap-1.5">
                <MapPin className="w-3.5 h-3.5 mt-0.5 text-gray-400 shrink-0" />
                <p><span className="font-medium">Bắc Giang:</span> 96 Xương Giang – TP Bắc Giang</p>
              </div>
              <div className="flex gap-1.5">
                <Phone className="w-3.5 h-3.5 mt-0.5 text-gray-400 shrink-0" />
                <div>
                  <p>Mua hàng: <a href="tel:0336419000" className="text-[#ff2d55] font-medium">0336.419.000</a></p>
                  <p className="text-gray-400">(8h00 – 21h30)</p>
                </div>
              </div>
              <div className="flex gap-1.5">
                <Phone className="w-3.5 h-3.5 mt-0.5 text-gray-400 shrink-0" />
                <div>
                  <p>CSKH: <a href="tel:02086282102" className="text-[#ff2d55] font-medium">0208.628.2102</a></p>
                  <p className="text-gray-400">(8h00 – 21h30)</p>
                </div>
              </div>
            </div>
          </div>

          {/* Cột 3: Cam kết + Bộ Công Thương */}
          <div>
            <h3 className="text-sm font-bold text-gray-800 mb-3">Cam kết</h3>
            <ul className="space-y-2 text-xs text-gray-600 mb-4">
              <li className="flex gap-1.5">
                <span className="text-green-500 font-bold">✓</span>
                Luôn cập nhật chương trình khuyến mãi
              </li>
              <li className="flex gap-1.5">
                <span className="text-green-500 font-bold">✓</span>
                Cam kết hàng chính hãng
              </li>
              <li className="flex gap-1.5">
                <span className="text-green-500 font-bold">✓</span>
                Bảo hành, bảo trì tại nhà KH tận tình, nhanh chóng
              </li>
            </ul>

            {/* Logo Bộ Công Thương */}
            <a
              href="http://online.gov.vn"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block"
            >
              <div className="flex items-center gap-1.5 border border-blue-600 rounded px-2 py-1.5 w-fit">
                <div className="bg-blue-600 rounded-full w-7 h-7 flex items-center justify-center shrink-0">
                  <span className="text-white text-[8px] font-bold leading-tight text-center">ONLINE<br/>GOV.VN</span>
                </div>
                <div className="text-center">
                  <p className="text-[9px] text-gray-500 leading-tight">ĐÃ THÔNG BÁO</p>
                  <p className="text-[10px] font-bold text-blue-700 leading-tight">BỘ CÔNG THƯƠNG</p>
                </div>
              </div>
            </a>

            {/* Mạng xã hội */}
            <div className="flex gap-2 mt-3">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center hover:opacity-80 transition-opacity">
                <Facebook className="w-4 h-4 text-white" />
              </a>
              <a href="mailto:bepthai@gmail.com"
                className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center hover:opacity-80 transition-opacity">
                <Mail className="w-4 h-4 text-white" />
              </a>
              <a href="tel:0336419000"
                className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center hover:opacity-80 transition-opacity">
                <Phone className="w-4 h-4 text-white" />
              </a>
              <a href="https://youtube.com" target="_blank" rel="noopener noreferrer"
                className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center hover:opacity-80 transition-opacity">
                <Youtube className="w-4 h-4 text-white" />
              </a>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-100 pt-4">
          <p className="text-center text-[11px] text-gray-400">
            © 2025 Bếp Thái – Thiết Bị Bếp Cao Cấp. Tất cả quyền được bảo lưu.
          </p>
        </div>
      </div>
    </footer>
  );
}
