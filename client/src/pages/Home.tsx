import { useState, useMemo } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { formatPrice, calcDiscount, getSessionId } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  Star, ShoppingCart, Zap, Tag, ChevronRight, Store, MapPin,
  Phone, MessageCircle, Heart, Search, Bell, Package, Flame, Sparkles
} from "lucide-react";
import StorefrontHeader from "@/components/StorefrontHeader";
import FlashSaleBanner from "@/components/FlashSaleBanner";
import ProductCard from "@/components/ProductCard";

type SortTab = "featured" | "bestseller" | "newest" | "price_asc" | "price_desc";

const SORT_TABS: { key: SortTab; label: string; icon: React.ReactNode }[] = [
  { key: "featured", label: "Đề xuất", icon: <Sparkles className="w-3.5 h-3.5" /> },
  { key: "bestseller", label: "Bán chạy", icon: <Flame className="w-3.5 h-3.5" /> },
  { key: "newest", label: "Hàng mới", icon: <Package className="w-3.5 h-3.5" /> },
  { key: "price_asc", label: "Giá ↑", icon: null },
  { key: "price_desc", label: "Giá ↓", icon: null },
];

export default function Home() {
  const [activeSort, setActiveSort] = useState<SortTab>("featured");
  const [activeCategory, setActiveCategory] = useState<number | undefined>(undefined);
  const sessionId = useMemo(() => getSessionId(), []);

  const { data: productsData, isLoading: productsLoading } = trpc.products.list.useQuery({
    sort: activeSort,
    categoryId: activeCategory,
    limit: 20,
  });

  const { data: categories } = trpc.categories.list.useQuery();
  const { data: flashSales } = trpc.flashSales.active.useQuery();

  const cartUpsert = trpc.cart.upsert.useMutation({
    onSuccess: () => toast.success("Đã thêm vào giỏ hàng!"),
    onError: () => toast.error("Có lỗi xảy ra, vui lòng thử lại"),
  });

  const handleAddToCart = (productId: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    cartUpsert.mutate({ sessionId, productId, quantity: 1 });
  };

  const products = productsData?.items ?? [];

  return (
    <div className="min-h-screen bg-gray-50">
      <StorefrontHeader />

      {/* Shop Banner / Hero */}
      <div className="bg-gradient-to-br from-primary to-orange-600 text-white">
        <div className="container py-4">
          {/* Shop Info Row */}
          <div className="flex items-center gap-3 mb-3">
            <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-2xl font-bold border-2 border-white/40">
              🍳
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-lg font-bold leading-tight">Bếp Thái - Thiết Bị Bếp Cao Cấp</h1>
              <div className="flex items-center gap-2 text-sm text-white/90 mt-0.5">
                <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                <span className="truncate">Thái Nguyên</span>
              </div>
            </div>
            <a href="tel:0966388746" className="flex-shrink-0">
              <Button size="sm" variant="outline" className="bg-white/20 border-white/40 text-white hover:bg-white/30 text-xs gap-1">
                <Phone className="w-3.5 h-3.5" />
                Gọi ngay
              </Button>
            </a>
          </div>

          {/* Stats Row */}
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 fill-yellow-300 text-yellow-300" />
              <span className="font-semibold">4.9</span>
              <span className="text-white/80">(120 đánh giá)</span>
            </div>
            <div className="text-white/80">|</div>
            <div className="text-white/90">
              <span className="font-semibold">500+</span> đã bán
            </div>
          </div>

          {/* Voucher Strip */}
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            <div className="flex-shrink-0 bg-white/20 border border-white/40 rounded px-2 py-1 text-xs flex items-center gap-1">
              <Tag className="w-3 h-3" />
              Giảm 10% đơn từ 2tr
            </div>
            <div className="flex-shrink-0 bg-white/20 border border-white/40 rounded px-2 py-1 text-xs flex items-center gap-1">
              <Tag className="w-3 h-3" />
              Freeship đơn từ 1tr
            </div>
            <div className="flex-shrink-0 bg-white/20 border border-white/40 rounded px-2 py-1 text-xs flex items-center gap-1">
              <Tag className="w-3 h-3" />
              Giảm 200K đơn từ 3tr
            </div>
          </div>
        </div>
      </div>

      {/* Flash Sale Banner */}
      {flashSales && flashSales.length > 0 && (
        <FlashSaleBanner flashSale={flashSales[0]} />
      )}

      {/* Category Filter */}
      {categories && categories.length > 0 && (
        <div className="bg-white border-b border-gray-100 sticky top-[56px] z-30">
          <div className="container">
            <div className="flex gap-2 overflow-x-auto py-2 scrollbar-hide">
              <button
                onClick={() => setActiveCategory(undefined)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                  activeCategory === undefined
                    ? "bg-primary text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Tất cả
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                    activeCategory === cat.id
                      ? "bg-primary text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Sort Tabs */}
      <div className="bg-white border-b border-gray-100 sticky top-[96px] z-20">
        <div className="container">
          <div className="flex">
            {SORT_TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveSort(tab.key)}
                className={`flex-1 flex items-center justify-center gap-1 py-2.5 text-xs font-medium transition-all border-b-2 ${
                  activeSort === tab.key
                    ? "border-primary text-primary"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="container py-3">
        {productsLoading ? (
          <div className="grid grid-cols-2 gap-2.5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl overflow-hidden">
                <Skeleton className="aspect-square w-full" />
                <div className="p-2.5 space-y-2">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                  <Skeleton className="h-5 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p>Không có sản phẩm nào</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={(e: React.MouseEvent<HTMLButtonElement>) => handleAddToCart(product.id, e)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="bg-white border-t border-gray-100 mt-4 py-6">
        <div className="container text-center text-xs text-gray-400 space-y-1">
          <p className="font-medium text-gray-600">Bếp Thái - Thiết Bị Bếp Cao Cấp</p>
          <p>📍 Thái Nguyên | 📞 0966.388.746</p>
          <p>Chuyên cung cấp thiết bị bếp chính hãng, bảo hành tận nơi</p>
        </div>
      </div>

      {/* Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 safe-area-bottom">
        <div className="container">
          <div className="flex">
            <Link href="/" className="flex-1 flex flex-col items-center py-2 text-primary">
              <Store className="w-5 h-5" />
              <span className="text-[10px] mt-0.5 font-medium">Cửa hàng</span>
            </Link>
            <Link href="/san-pham" className="flex-1 flex flex-col items-center py-2 text-gray-400 hover:text-primary transition-colors">
              <Search className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">Tìm kiếm</span>
            </Link>
            <Link href="/gio-hang" className="flex-1 flex flex-col items-center py-2 text-gray-400 hover:text-primary transition-colors">
              <ShoppingCart className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">Giỏ hàng</span>
            </Link>
            <Link href="/tai-khoan" className="flex-1 flex flex-col items-center py-2 text-gray-400 hover:text-primary transition-colors">
              <Bell className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">Tài khoản</span>
            </Link>
            <Link href="/admin" className="flex-1 flex flex-col items-center py-2 text-gray-400 hover:text-primary transition-colors">
              <Package className="w-5 h-5" />
              <span className="text-[10px] mt-0.5">Quản lý</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom padding for nav */}
      <div className="h-16" />
    </div>
  );
}
