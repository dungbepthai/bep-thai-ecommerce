import { useState, useMemo, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Search, ShoppingCart, User } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { getSessionId } from "@/lib/utils";

export default function StorefrontHeader() {
  const [search, setSearch] = useState("");
  const [, navigate] = useLocation();
  const sessionId = useMemo(() => getSessionId(), []);
  const [customerName, setCustomerName] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("bt_customer");
    if (stored) {
      try { setCustomerName(JSON.parse(stored).name ?? null); } catch {}
    }
  }, []);

  const { data: cartItems } = trpc.cart.get.useQuery({ sessionId });
  const cartCount = cartItems?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/san-pham?q=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white header-shadow">
      <div className="container">
        <div className="flex items-center gap-2 py-2.5">
          {/* Logo */}
          <Link href="/" className="flex-shrink-0 font-bold text-primary text-lg leading-none">
            🍳 Bếp Thái
          </Link>

          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1">
            <div className="relative">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm thiết bị bếp..."
                className="w-full bg-gray-100 rounded-full px-4 py-1.5 text-sm pr-9 outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              />
              <button type="submit" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-primary transition-colors">
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Account */}
          <Link href={customerName ? "/tai-khoan" : "/dang-nhap"} className="flex-shrink-0 p-1.5 text-gray-600 hover:text-primary transition-colors">
            <User className="w-5 h-5" />
          </Link>

          {/* Cart */}
          <Link href="/gio-hang" className="relative flex-shrink-0 p-1.5 text-gray-600 hover:text-primary transition-colors">
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-primary text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                {cartCount > 9 ? "9+" : cartCount}
              </span>
            )}
          </Link>
        </div>
        {/* Nav bar */}
        <nav className="flex items-center gap-4 pb-2 text-sm overflow-x-auto scrollbar-none">
          <Link href="/san-pham" className="flex-shrink-0 text-gray-600 hover:text-primary transition-colors font-medium">Sản phẩm</Link>
          <Link href="/blog" className="flex-shrink-0 text-gray-600 hover:text-primary transition-colors font-medium">Blog</Link>
          <Link href="/bai-viet/chinh-sach-van-chuyen" className="flex-shrink-0 text-gray-500 hover:text-primary transition-colors text-xs">Vận chuyển</Link>
          <Link href="/bai-viet/chinh-sach-bao-hanh" className="flex-shrink-0 text-gray-500 hover:text-primary transition-colors text-xs">Bảo hành</Link>
          <Link href="/bai-viet/chinh-sach-doi-tra" className="flex-shrink-0 text-gray-500 hover:text-primary transition-colors text-xs">Đổi trả</Link>
        </nav>
      </div>
    </header>
  );
}
