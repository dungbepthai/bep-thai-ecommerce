import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { MessageCircle } from "lucide-react";

// Đọc staffId từ cookie bt_ref
function getAffiliateCookieId(): number | null {
  try {
    const match = document.cookie.match(/(?:^|;\s*)bt_ref=([^;]+)/);
    const val = match ? parseInt(match[1], 10) : NaN;
    return isNaN(val) ? null : val;
  } catch {
    return null;
  }
}

// Số Zalo mặc định của cửa hàng (fallback khi không có affiliate)
const DEFAULT_ZALO_PHONE = "0966388746";
const DEFAULT_NAME = "Bếp Thái";

export default function AffiliateZaloButton() {
  const [staffId, setStaffId] = useState<number | null>(null);
  const [visible, setVisible] = useState(false);

  // Đọc cookie sau khi mount (client-only)
  useEffect(() => {
    const id = getAffiliateCookieId();
    setStaffId(id);
    // Hiện nút sau 1s để tránh layout shift
    const t = setTimeout(() => setVisible(true), 1000);
    return () => clearTimeout(t);
  }, []);

  // Fetch thông tin nhân viên nếu có cookie
  const { data: staffInfo } = trpc.staff.getById.useQuery(
    { id: staffId! },
    { enabled: staffId !== null }
  );

  // Rung sau 3s, lặp lại mỗi 8s
  const [shaking, setShaking] = useState(false);
  useEffect(() => {
    if (!visible) return;
    const trigger = () => {
      setShaking(true);
      setTimeout(() => setShaking(false), 600);
    };
    const t1 = setTimeout(trigger, 3000);
    const interval = setInterval(trigger, 8000);
    return () => { clearTimeout(t1); clearInterval(interval); };
  }, [visible]);

  if (!visible) return null;

  // Nếu có nhân viên affiliate và có số điện thoại → dùng số đó
  const phone = staffInfo?.phone ?? DEFAULT_ZALO_PHONE;
  const name = staffInfo?.name ?? DEFAULT_NAME;
  const avatar = staffInfo?.avatarUrl ?? null;

  // Format số điện thoại cho Zalo (bỏ dấu chấm/gạch, đảm bảo bắt đầu bằng 0)
  const zaloPhone = phone.replace(/[^0-9]/g, "");
  const zaloUrl = `https://zalo.me/${zaloPhone}`;

  return (
    <a
      href={zaloUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`fixed bottom-20 right-4 z-[60] flex flex-col items-center gap-1 group transition-transform ${shaking ? "animate-[zalo-shake_0.6s_ease-in-out]" : ""}`}
      aria-label={`Nhắn tin Zalo với ${name}`}
    >
      {/* Tooltip tên nhân viên */}
      <div className="bg-white text-gray-800 text-[11px] font-medium px-2 py-1 rounded-full shadow-md border border-gray-100 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
        {staffId && staffInfo ? `Chat với ${name}` : "Nhắn tin Zalo"}
      </div>

      {/* Nút bong bóng */}
      <div className="relative w-14 h-14 rounded-full shadow-lg overflow-hidden border-2 border-white ring-2 ring-[#0068FF]/30 hover:ring-[#0068FF]/60 transition-all duration-200 hover:scale-110 active:scale-95">
        {/* Pulse animation */}
        <span className="absolute inset-0 rounded-full bg-[#0068FF]/20 animate-ping" />

        {/* Avatar hoặc icon Zalo */}
        {avatar ? (
          <img
            src={avatar}
            alt={name}
            className="w-full h-full object-cover relative z-10"
          />
        ) : (
          <div className="w-full h-full bg-[#0068FF] flex items-center justify-center relative z-10">
            {/* Zalo logo SVG */}
            <svg viewBox="0 0 48 48" className="w-8 h-8" fill="none">
              <rect width="48" height="48" rx="12" fill="#0068FF" />
              <text x="50%" y="54%" dominantBaseline="middle" textAnchor="middle" fill="white" fontSize="20" fontWeight="bold" fontFamily="Arial">Z</text>
            </svg>
          </div>
        )}
      </div>

      {/* Tên nhân viên bên dưới (chỉ hiện khi có affiliate) */}
      {staffId && staffInfo && (
        <div className="bg-[#0068FF] text-white text-[10px] font-medium px-2 py-0.5 rounded-full shadow-sm max-w-[80px] truncate text-center">
          {name.split(" ").slice(-1)[0]}
        </div>
      )}
    </a>
  );
}
