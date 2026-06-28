import { useState, useMemo, useRef, useEffect } from "react";
import { useParams, Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { formatPrice, calcDiscount, getSessionId } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  Star, ShoppingCart, ChevronLeft, Share2, Shield, Truck,
  RotateCcw, Phone, ChevronDown, ChevronUp, Tag, Zap, Package,
  MessageCircle, Home, X
} from "lucide-react";
import StorefrontHeader from "@/components/StorefrontHeader";
import Footer from "@/components/Footer";
import VideoSection from "@/components/VideoSection";
import { Copy, Link2 } from "lucide-react";

// ─── Sale Banner với countdown ─────────────────────────────────────────────────
function useSaleCountdown(endDate: Date | string) {
  const getLeft = () => {
    const diff = Math.max(0, new Date(endDate).getTime() - Date.now());
    return { h: Math.floor(diff / 3600000), m: Math.floor((diff % 3600000) / 60000), s: Math.floor((diff % 60000) / 1000) };
  };
  const [t, setT] = useState(getLeft);
  useEffect(() => { const id = setInterval(() => setT(getLeft()), 1000); return () => clearInterval(id); }, [endDate]);
  return t;
}
function SaleBanner({ sale, label, color }: { sale: { endDate: Date | string; discountPercent: number }; label: string; color: string }) {
  const { h, m, s } = useSaleCountdown(sale.endDate);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div className={`flex items-center justify-between bg-gradient-to-r ${color} rounded-lg px-3 py-2 mb-3`}>
      <div className="flex items-center gap-1.5 text-white">
        <Zap className="w-4 h-4" />
        <span className="text-sm font-bold">{label}</span>
      </div>
      <span className="text-white text-xs opacity-90">Kết thúc sau {pad(h)}:{pad(m)}:{pad(s)}</span>
    </div>
  );
}

// ─── Affiliate Box: chỉ hiển thị khi nhân viên đăng nhập ─────────────────────────
function AffiliateBox({ staffId, productId, commission }: { staffId?: number; productId: number; commission?: string | null }) {
  const [affiliateUrl, setAffiliateUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const getLinkMut = trpc.affiliate.getLink.useMutation({
    onSuccess: (data) => {
      const fullUrl = `${window.location.origin}${data.url}`;
      setAffiliateUrl(fullUrl);
    },
  });

  if (!staffId) return null; // Không phải nhân viên

  const handleGetLink = () => {
    getLinkMut.mutate({ staffId, productId });
  };

  const handleCopy = () => {
    if (!affiliateUrl) return;
    navigator.clipboard.writeText(affiliateUrl).then(() => {
      setCopied(true);
      toast.success("Đã sao chép link affiliate!");
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const handleShare = () => {
    if (!affiliateUrl) return;
    if (navigator.share) {
      navigator.share({ title: "Xem sản phẩm này", url: affiliateUrl });
    } else {
      handleCopy();
    }
  };

  return (
    <div className="mt-3 bg-gradient-to-r from-orange-50 to-red-50 border border-orange-200 rounded-xl px-3 py-3">
      <div className="flex items-center gap-2 mb-2">
        <Tag className="w-4 h-4 text-[#ff2d55]" />
        <span className="text-xs font-semibold text-gray-800">Link Affiliate của bạn</span>
        {commission && <span className="ml-auto text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium">HH {commission}%</span>}
      </div>
      {!affiliateUrl ? (
        <button
          onClick={handleGetLink}
          disabled={getLinkMut.isPending}
          className="w-full text-xs bg-[#ff2d55] text-white rounded-lg py-2 font-medium active:scale-95 transition-all disabled:opacity-60"
        >
          {getLinkMut.isPending ? "Đang tạo..." : "Tạo link affiliate"}
        </button>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 bg-white border border-orange-200 rounded-lg px-2.5 py-1.5">
            <Link2 className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
            <span className="text-[11px] text-gray-600 truncate flex-1">{affiliateUrl}</span>
          </div>
          <div className="flex gap-2">
            <button onClick={handleCopy} className="flex-1 flex items-center justify-center gap-1.5 text-xs bg-white border border-orange-200 text-orange-600 rounded-lg py-1.5 font-medium active:scale-95 transition-all">
              <Copy className="w-3.5 h-3.5" />
              {copied ? "Đã sao chép" : "Sao chép"}
            </button>
            <button onClick={handleShare} className="flex-1 flex items-center justify-center gap-1.5 text-xs bg-[#ff2d55] text-white rounded-lg py-1.5 font-medium active:scale-95 transition-all">
              <Share2 className="w-3.5 h-3.5" />
              Chia sẻ
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [, navigate] = useLocation();
  const [qty, setQty] = useState(1);
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "reviews" | "description" | "related">("overview");
  const [selectedImg, setSelectedImg] = useState(0);
  // Phone popup state
  const [showPhonePopup, setShowPhonePopup] = useState(false);
  const [phoneInput, setPhoneInput] = useState("");
  const [phoneStep, setPhoneStep] = useState<"phone" | "name">("phone");
  const [nameInput, setNameInput] = useState("");
  const [pendingAction, setPendingAction] = useState<"cart" | "buy" | null>(null);
  // Social proof toast state
  const [socialProof, setSocialProof] = useState<{ name: string; amount: string } | null>(null);
  const sessionId = useMemo(() => getSessionId(), []);

  // Đọc thông tin nhân viên từ cookie (nếu đăng nhập)
  const staffInfo = useMemo(() => {
    try {
      const raw = document.cookie.split(";").find(c => c.trim().startsWith("bt_staff="));
      if (!raw) return null;
      const val = raw.split("=").slice(1).join("=");
      return JSON.parse(decodeURIComponent(val)) as { id: number; name: string; affiliateCode: string; commission: string };
    } catch { return null; }
  }, []);

  // Section refs for scroll-to
  const overviewRef = useRef<HTMLDivElement>(null);
  const reviewsRef = useRef<HTMLDivElement>(null);
  const descriptionRef = useRef<HTMLDivElement>(null);
  const relatedRef = useRef<HTMLDivElement>(null);

  const { data, isLoading } = trpc.products.bySlug.useQuery({ slug: slug ?? "" }, { enabled: !!slug });
  const { data: relatedData } = trpc.products.list.useQuery({ limit: 8 });
  const product_id = data?.product?.id;
  const { data: relatedPosts } = trpc.blog.getByProduct.useQuery(
    { productId: product_id! },
    { enabled: !!product_id }
  );
  const { data: activeSales } = trpc.flashSales.active.useQuery();

  const trackEvent = trpc.tracking.event.useMutation();

  const cartUpsert = trpc.cart.upsert.useMutation({
    onSuccess: () => toast.success("Đã thêm vào giỏ hàng!"),
    onError: () => toast.error("Có lỗi xảy ra"),
  });
  const loginOrRegister = trpc.customerAuth.loginOrRegister.useMutation({
    onSuccess: (data) => {
      localStorage.setItem("bt_customer", JSON.stringify(data.customer));
      setShowPhonePopup(false);
      if (pendingAction === "cart") cartUpsert.mutate({ sessionId, productId: product_id!, quantity: qty });
      if (pendingAction === "buy") cartUpsert.mutate({ sessionId, productId: product_id!, quantity: qty }, { onSuccess: () => navigate("/gio-hang") });
      setPendingAction(null);
    },
    onError: () => toast.error("Số điện thoại không hợp lệ"),
  });

  // TikTok: ViewContent khi sản phẩm load xong
  useEffect(() => {
    if (!data?.product) return;
    const p = data.product;
    trackEvent.mutate({
      event: "ViewContent",
      contentId: String(p.id),
      contentName: p.name,
      contentCategory: String(p.categoryId ?? ""),
      price: Number(p.price),
      currency: "VND",
      pageUrl: window.location.href,
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.product?.id]);

  // Phone popup timer: show after 5-6s if no customer info
  useEffect(() => {
    const alreadyHasPhone = !!localStorage.getItem("bt_customer");
    if (alreadyHasPhone) return;
    const delay = 5000 + Math.random() * 1000; // 5-6s
    const timer = setTimeout(() => setShowPhonePopup(true), delay);
    return () => clearTimeout(timer);
  }, []);

  // Social proof toast: show after 30s with fake purchase data
  useEffect(() => {
    const NAMES = ["Nguyễn Văn A", "Trần Thị B", "Lê Minh C", "Phạm Thu D", "Hoàng Văn E", "Đỗ Thị F", "Vũ Quang G", "Bùi Lan H"];
    const AMOUNTS = ["2.450.000đ", "3.200.000đ", "5.700.000đ", "8.900.000đ", "11.500.000đ", "15.200.000đ", "6.800.000đ", "4.100.000đ"];
    const timer = setTimeout(() => {
      const name = NAMES[Math.floor(Math.random() * NAMES.length)];
      const amount = AMOUNTS[Math.floor(Math.random() * AMOUNTS.length)];
      setSocialProof({ name, amount });
      setTimeout(() => setSocialProof(null), 6000);
    }, 30000);
    return () => clearTimeout(timer);
  }, []);

  // Scroll spy: update active tab based on scroll position
  useEffect(() => {
    const handleScroll = () => {
      const sections = [
        { key: "related" as const, ref: relatedRef },
        { key: "description" as const, ref: descriptionRef },
        { key: "reviews" as const, ref: reviewsRef },
        { key: "overview" as const, ref: overviewRef },
      ];
      for (const { key, ref } of sections) {
        if (ref.current) {
          const top = ref.current.getBoundingClientRect().top;
          if (top <= 100) {
            setActiveTab(key);
            break;
          }
        }
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // SEO: cập nhật meta tags động khi sản phẩm load xong
  useEffect(() => {
    if (!data?.product) return;
    const p = data.product;
    const title = `${p.name} | Bếp Thái`;
    const desc = p.shortDescription || `Mua ${p.name} chính hãng tại Bếp Thái Thái Nguyên. Bảo hành chính hãng, giao hàng toàn quốc.`;
    const url = `https://bepthaimall.com/san-pham/${p.slug}`;
    const imgUrl = data.images?.[0]?.url || "";
    document.title = title;
    // meta description
    let metaDesc = document.querySelector<HTMLMetaElement>("meta[name='description']");
    if (!metaDesc) { metaDesc = document.createElement("meta"); metaDesc.name = "description"; document.head.appendChild(metaDesc); }
    metaDesc.content = desc;
    // canonical
    let canonical = document.querySelector<HTMLLinkElement>("link[rel='canonical']");
    if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.appendChild(canonical); }
    canonical.href = url;
    // OG tags
    const setMeta = (prop: string, val: string, attr = "property") => {
      let el = document.querySelector<HTMLMetaElement>(`meta[${attr}='${prop}']`);
      if (!el) { el = document.createElement("meta"); el.setAttribute(attr, prop); document.head.appendChild(el); }
      el.content = val;
    };
    setMeta("og:title", title);
    setMeta("og:description", desc);
    setMeta("og:url", url);
    setMeta("og:type", "product");
    if (imgUrl) setMeta("og:image", imgUrl);
    setMeta("twitter:title", title, "name");
    setMeta("twitter:description", desc, "name");
    if (imgUrl) setMeta("twitter:image", imgUrl, "name");
    // JSON-LD Product
    let ldScript = document.getElementById("ld-product");
    if (!ldScript) { ldScript = document.createElement("script"); ldScript.id = "ld-product"; ldScript.setAttribute("type", "application/ld+json"); document.head.appendChild(ldScript); }
    ldScript.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Product",
      "name": p.name,
      "description": desc,
      "url": url,
      ...(imgUrl ? { "image": imgUrl } : {}),
      "offers": {
        "@type": "Offer",
        "priceCurrency": "VND",
        "price": String(p.price),
        "availability": "https://schema.org/InStock",
        "seller": { "@type": "Organization", "name": "Bếp Thái" }
      },
      ...(data.reviews?.length ? {
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": String(p.rating ?? 5),
          "reviewCount": String(p.reviewCount ?? data.reviews.length)
        }
      } : {})
    });
    return () => { document.title = "Bếp Thái - Thiết Bị Bếp Cao Cấp Thái Nguyên"; };
  }, [data]);

  const scrollTo = (ref: React.RefObject<HTMLDivElement | null>, key: typeof activeTab) => {
    setActiveTab(key);
    if (ref.current) {
      const y = ref.current.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <StorefrontHeader />
        <div className="space-y-2">
          <Skeleton className="aspect-square w-full" />
          <div className="bg-white p-4 space-y-3">
            <Skeleton className="h-7 w-1/2" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">Không tìm thấy sản phẩm</p>
          <Button onClick={() => navigate("/")}>Về trang chủ</Button>
        </div>
      </div>
    );
  }

  const { product, images, reviews } = data;
  const price = Number(product.price);
  const originalPrice = product.originalPrice ? Number(product.originalPrice) : null;
  const discount = originalPrice ? calcDiscount(originalPrice, price) : 0;
  const attrs = product.attributes as Record<string, string> | null;
  const imgList = images.length > 0 ? images : [{ id: 0, url: `https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600&q=80`, altText: product.name }];

  const hasPhone = !!localStorage.getItem("bt_customer");

  const handleAddToCart = () => {
    if (!hasPhone) { setPendingAction("cart"); setShowPhonePopup(true); return; }
    // TikTok: AddToCart
    trackEvent.mutate({
      event: "AddToCart",
      contentId: String(product.id),
      contentName: product.name,
      price: Number(product.price),
      currency: "VND",
      quantity: qty,
      value: Number(product.price) * qty,
      pageUrl: window.location.href,
    });
    cartUpsert.mutate({ sessionId, productId: product.id, quantity: qty });
  };

  const handleBuyNow = () => {
    if (!hasPhone) { setPendingAction("buy"); setShowPhonePopup(true); return; }
    cartUpsert.mutate(
      { sessionId, productId: product.id, quantity: qty },
      { onSuccess: () => navigate("/gio-hang") }
    );
  };

  const avgRating = Number(product.rating ?? 0);

  // Tìm sale đang áp dụng cho sản phẩm này
  // Ưu tiên: (1) sale có productIds cụ thể chứa sản phẩm này, (2) sale áp dụng tất cả
  // Trong cùng nhóm: mega_sale > flash_sale
  const salesForProduct = activeSales?.filter((s) => {
    const ids = (s.productIds as number[]) ?? [];
    return ids.length > 0 && ids.includes(product.id);
  }) ?? [];
  const salesForAll = activeSales?.filter((s) => {
    const ids = (s.productIds as number[]) ?? [];
    return ids.length === 0;
  }) ?? [];
  const pickBest = (list: typeof salesForProduct) =>
    list.find((s) => s.type === "mega_sale") ?? list[0] ?? null;
  const activeSale = pickBest(salesForProduct) ?? pickBest(salesForAll);
  const saleLabel = activeSale?.type === "mega_sale" ? "Mega Sale" : activeSale ? "Flash Sale" : null;
  const saleColor = activeSale?.type === "mega_sale"
    ? "from-purple-600 to-pink-600"
    : "from-orange-500 to-red-500";

  return (
    <>
    <div className="min-h-screen bg-[#f5f5f5]">
      {/* Top nav bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm border-b border-gray-100">
        <div className="flex items-center h-12 px-3 gap-2 max-w-lg mx-auto">
          <button onClick={() => navigate("/")} className="p-1.5 rounded-full hover:bg-gray-100 transition-colors">
            <ChevronLeft className="w-5 h-5 text-gray-700" />
          </button>
          <div className="flex-1 text-sm font-medium text-gray-800 truncate">{product.name}</div>
          <button className="p-1.5 rounded-full hover:bg-gray-100 transition-colors">
            <Share2 className="w-4.5 h-4.5 text-gray-600" />
          </button>
          <Link href="/gio-hang">
            <button className="p-1.5 rounded-full hover:bg-gray-100 transition-colors">
              <ShoppingCart className="w-4.5 h-4.5 text-gray-600" />
            </button>
          </Link>
        </div>
      </div>

      <div className="pt-12 pb-24">
        {/* ── Image Gallery ── */}
        <div className="bg-white">
          <div className="relative aspect-square overflow-hidden max-w-lg mx-auto">
            <img
              src={imgList[selectedImg]?.url ?? imgList[0]?.url}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {discount > 0 && (
              <div className="absolute top-3 left-3 bg-[#ff2d55] text-white text-xs font-bold px-2 py-1 rounded">
                -{discount}%
              </div>
            )}
            {saleLabel && (
              <div className={`absolute top-3 right-3 bg-gradient-to-r ${saleColor} text-white text-xs font-bold px-2 py-1 rounded flex items-center gap-1`}>
                <Zap className="w-3 h-3" /> {saleLabel}
              </div>
            )}
            <div className="absolute bottom-3 right-3 bg-black/50 text-white text-xs px-2 py-0.5 rounded-full">
              {selectedImg + 1}/{imgList.length}
            </div>
          </div>
          {/* Thumbnail strip */}
          {imgList.length > 1 && (
            <div className="flex gap-2 px-4 py-2.5 overflow-x-auto max-w-lg mx-auto">
              {imgList.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setSelectedImg(i)}
                  className={`flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden border-2 transition-all ${i === selectedImg ? "border-[#ff2d55]" : "border-gray-200"}`}
                >
                  <img src={img.url} alt={`Ảnh sản phẩm ${i + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── Price & Name ── */}
        <div className="bg-white mt-2 px-4 py-4 max-w-lg mx-auto">
          {/* Sale banner row */}
          {saleLabel && activeSale && (
            <SaleBanner sale={activeSale} label={saleLabel} color={saleColor} />
          )}

          {/* Price */}
          <div className="flex items-baseline gap-2 mb-1.5">
            <span className="text-2xl font-bold text-[#ff2d55]">{formatPrice(price)}</span>
            {originalPrice && originalPrice > price && (
              <span className="text-sm text-gray-400 line-through">{formatPrice(originalPrice)}</span>
            )}
            {discount > 0 && (
              <span className="bg-[#ff2d55]/10 text-[#ff2d55] text-xs font-bold px-1.5 py-0.5 rounded">-{discount}%</span>
            )}
          </div>

          {/* Name */}
          <h1 className="text-[15px] font-semibold text-gray-800 leading-snug mb-2">{product.name}</h1>

          {/* Rating & Sold */}
          <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
            <div className="flex items-center gap-1">
              <div className="flex">
                {[1,2,3,4,5].map((s) => (
                  <Star key={s} className={`w-3 h-3 ${s <= Math.round(avgRating) ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`} />
                ))}
              </div>
              <span className="font-medium text-gray-700">{avgRating.toFixed(1)}</span>
              <span>({product.reviewCount})</span>
            </div>
            <span className="text-gray-300">|</span>
            <span>Đã bán {product.soldCount}</span>
          </div>

          {/* Shipping info */}
          <div className="border border-gray-100 rounded-xl divide-y divide-gray-50">
            <div className="flex items-start gap-3 px-3 py-2.5">
              <Truck className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <div className="text-xs font-medium text-gray-800">Nhận hàng sau khi đặt từ 2-5 ngày</div>
                <div className="text-xs text-gray-400">Phí vận chuyển: <span className="line-through">200.000đ</span> <span className="text-blue-600 font-medium">0đ</span></div>
                <div className="text-xs text-blue-600">Giảm 200K phí vận chuyển cho đơn trên 1Tr đ</div>
              </div>
            </div>
            <div className="flex items-start gap-3 px-3 py-2.5">
              <Shield className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <div className="text-xs font-medium text-green-600">Bếp Thái đảm bảo</div>
                <div className="grid grid-cols-2 gap-x-4 mt-1">
                  {["Trả hàng không phí", "Hàng thật 100%", "Hoàn tiền tự động", "Hỗ trợ 24/7"].map((t) => (
                    <div key={t} className="flex items-center gap-1 text-[11px] text-gray-500">
                      <span className="text-green-500">✓</span> {t}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Voucher & Promotions */}
          <div className="mt-3 border border-gray-100 rounded-xl px-3 py-2.5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-gray-800">Voucher & khuyến mãi</span>
              <ChevronDown className="w-4 h-4 text-gray-400" />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {[
                { label: "Giảm 10%", sub: "Đơn từ 2tr", color: "bg-red-50 border-red-200 text-red-600" },
                { label: "Freeship", sub: "Đơn từ 1tr", color: "bg-blue-50 border-blue-200 text-blue-600" },
                { label: "Giảm 200K", sub: "Đơn từ 3tr", color: "bg-orange-50 border-orange-200 text-orange-600" },
              ].map((v) => (
                <div key={v.label} className={`flex-shrink-0 border rounded-lg px-2.5 py-1.5 ${v.color}`}>
                  <div className="text-xs font-bold">{v.label}</div>
                  <div className="text-[10px] opacity-75">{v.sub}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Options - hidden */}

          {/* Affiliate commission - chỉ hiển thị khi đăng nhập nhân viên */}
          <AffiliateBox staffId={staffInfo?.id} productId={product.id} commission={staffInfo?.commission} />

          {/* Quantity */}
          <div className="flex items-center gap-3 mt-4">
            <span className="text-sm text-gray-600">Số lượng:</span>
            <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-9 h-9 flex items-center justify-center text-gray-600 hover:bg-gray-100 active:scale-95 transition-all">−</button>
              <span className="w-10 text-center text-sm font-semibold">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="w-9 h-9 flex items-center justify-center text-gray-600 hover:bg-gray-100 active:scale-95 transition-all">+</button>
            </div>
            <span className="text-xs text-gray-400">Còn {product.stock} sản phẩm</span>
          </div>
        </div>

        {/* ── Sticky Tab Bar ── */}
        <div className="sticky top-12 z-40 bg-white border-b border-gray-100 shadow-sm mt-2">
          <div className="flex max-w-lg mx-auto">
            {[
              { key: "overview" as const, label: "Tổng quan", ref: overviewRef },
              { key: "reviews" as const, label: "Đánh giá", ref: reviewsRef },
              { key: "description" as const, label: "Mô tả", ref: descriptionRef },
              { key: "related" as const, label: "Đề xuất", ref: relatedRef },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => scrollTo(tab.ref, tab.key)}
                className={`flex-1 py-3 text-xs font-medium border-b-2 transition-all ${
                  activeTab === tab.key
                    ? "border-[#ff2d55] text-[#ff2d55]"
                    : "border-transparent text-gray-500"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── SECTION: Tổng quan (Thông số kỹ thuật) ── */}
        <div ref={overviewRef} className="bg-white mt-2 px-4 py-4 max-w-lg mx-auto">
          <h2 className="text-sm font-bold text-gray-800 mb-3">Thông số kỹ thuật</h2>
          {attrs && Object.keys(attrs).length > 0 ? (
            <div className="divide-y divide-gray-50">
              {Object.entries(attrs).map(([key, val]) => (
                <div key={key} className="flex justify-between py-2.5">
                  <span className="text-sm text-gray-500 w-2/5">{key}</span>
                  <span className="text-sm font-medium text-gray-800 text-right w-3/5">{val}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400">Đang cập nhật thông số kỹ thuật...</p>
          )}
        </div>

        {/* ── SECTION: Đánh giá ── */}
        <div ref={reviewsRef} className="bg-white mt-2 px-4 py-4 max-w-lg mx-auto">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-bold text-gray-800">Đánh giá của khách hàng ({reviews.length})</h2>
          </div>

          {/* Rating summary */}
          <div className="flex items-center gap-4 bg-gray-50 rounded-xl p-4 mb-4">
            <div className="text-center min-w-[60px]">
              <div className="text-4xl font-bold text-[#ff2d55]">{avgRating.toFixed(1)}</div>
              <div className="flex justify-center mt-1 gap-0.5">
                {[1,2,3,4,5].map((s) => (
                  <Star key={s} className={`w-3 h-3 ${s <= Math.round(avgRating) ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`} />
                ))}
              </div>
              <div className="text-[10px] text-gray-400 mt-1">{product.reviewCount} đánh giá</div>
            </div>
            <div className="flex-1 space-y-1">
              {[5,4,3,2,1].map((star) => {
                const count = reviews.filter((r) => r.rating === star).length;
                const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                return (
                  <div key={star} className="flex items-center gap-2">
                    <span className="text-xs w-3 text-gray-500">{star}</span>
                    <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                      <div className="bg-yellow-400 h-1.5 rounded-full transition-all" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs text-gray-400 w-4">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Filter chips */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-3">
            {["Có ảnh/video", "5 ★", "4 ★", "3 ★"].map((f) => (
              <button key={f} className="flex-shrink-0 text-xs border border-gray-200 rounded-full px-3 py-1.5 text-gray-600 hover:border-[#ff2d55] hover:text-[#ff2d55] transition-colors">
                {f}
              </button>
            ))}
          </div>

          {/* Review list */}
          <div className="space-y-4">
            {(showAllReviews ? reviews : reviews.slice(0, 3)).map((review) => (
              <div key={review.id} className="border-b border-gray-50 pb-4 last:border-0">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#ff2d55] to-orange-400 flex items-center justify-center text-white font-bold text-sm">
                    {review.customerName.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-medium text-gray-800">{review.customerName}</span>
                      {review.isVerified && (
                        <span className="text-[10px] bg-green-100 text-green-600 px-1.5 py-0.5 rounded-full">Đã mua</span>
                      )}
                    </div>
                    <div className="flex gap-0.5 mt-0.5">
                      {[1,2,3,4,5].map((s) => (
                        <Star key={s} className={`w-3 h-3 ${s <= review.rating ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`} />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{review.comment}</p>
                {Array.isArray((review as any).images) && (review as any).images.length > 0 && (
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {(review as any).images.map((img: string, i: number) => (
                      <img key={i} src={img} alt={`Ảnh đánh giá ${i + 1}`} className="w-16 h-16 rounded-lg object-cover border border-gray-100 cursor-pointer hover:opacity-90 transition-opacity" onClick={() => window.open(img, '_blank')} />
                    ))}
                  </div>
                )}
              </div>
            ))}
            {reviews.length === 0 && (
              <div className="text-center py-8">
                <MessageCircle className="w-10 h-10 text-gray-200 mx-auto mb-2" />
                <p className="text-sm text-gray-400">Chưa có đánh giá nào. Hãy là người đầu tiên!</p>
              </div>
            )}
          </div>
          {reviews.length > 3 && (
            <button
              onClick={() => setShowAllReviews(!showAllReviews)}
              className="flex items-center gap-1 text-[#ff2d55] text-sm mt-3 font-medium mx-auto w-full justify-center py-2 border border-[#ff2d55]/30 rounded-lg hover:bg-[#ff2d55]/5 transition-colors"
            >
              {showAllReviews
                ? <><ChevronUp className="w-4 h-4" />Thu gọn</>  
                : <><ChevronDown className="w-4 h-4" />Xem thêm {reviews.length - 3} đánh giá</>}
            </button>
          )}
        </div>

        {/* ── SECTION: Mô tả ── */}
        <div ref={descriptionRef} className="bg-white mt-2 px-4 py-4 max-w-lg mx-auto">
          <h2 className="text-sm font-bold text-gray-800 mb-3">Mô tả sản phẩm</h2>
          <div
            className={`prose prose-sm max-w-none text-gray-700 text-sm leading-relaxed ${!showFullDesc ? "max-h-56 overflow-hidden relative" : ""}`}
          >
            {!showFullDesc && (
              <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white to-transparent pointer-events-none" />
            )}
            {product.description ? (
              <div dangerouslySetInnerHTML={{ __html: product.description }} />
            ) : (
              <p style={{ whiteSpace: 'pre-wrap' }}>{product.shortDescription ?? "Đang cập nhật mô tả sản phẩm..."}</p>
            )}
          </div>
          <button
            onClick={() => setShowFullDesc(!showFullDesc)}
            className="flex items-center gap-1 text-[#ff2d55] text-sm mt-3 font-medium mx-auto"
          >
            {showFullDesc ? <><ChevronUp className="w-4 h-4" />Thu gọn</> : <><ChevronDown className="w-4 h-4" />Xem thêm</>}
          </button>
        </div>

        {/* ── SECTION: Bài viết liên quan ── */}
        {relatedPosts && relatedPosts.length > 0 && (
          <div className="bg-white mt-2 px-4 py-4 max-w-lg mx-auto">
            <h2 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
              <span className="w-1 h-4 bg-[#ff2d55] rounded-full inline-block"></span>
              Bài viết liên quan
            </h2>
            <div className="space-y-3">
              {relatedPosts.map((post) => (
                <Link key={post.id} href={`/blog/${post.slug}`} className="flex gap-3 group">
                  {post.thumbnail ? (
                    <img
                      src={post.thumbnail}
                      alt={post.title}
                      className="w-20 h-16 object-cover rounded-lg flex-shrink-0"
                    />
                  ) : (
                    <div className="w-20 h-16 bg-gradient-to-br from-red-100 to-orange-100 rounded-lg flex-shrink-0 flex items-center justify-center">
                      <span className="text-red-300 text-xs">✍️</span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[#ff2d55] font-medium mb-0.5">
                      {post.category === "may-hut-mui" ? "Máy hút mùi" :
                       post.category === "danh-gia" ? "Đánh giá sản phẩm" :
                       post.category === "huong-dan" ? "Hướng dẫn sử dụng" :
                       post.category ?? "Blog"}
                    </p>
                    <h3 className="text-sm font-medium text-gray-800 line-clamp-2 group-hover:text-[#ff2d55] transition-colors leading-snug">
                      {post.title}
                    </h3>
                    {post.publishedAt && (
                      <p className="text-[11px] text-gray-400 mt-1">
                        {new Date(post.publishedAt).toLocaleDateString("vi-VN")}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* ── SECTION: Video nhà sáng tạo ── */}
        {Array.isArray(product.videoUrls) && product.videoUrls.length > 0 && (
          <VideoSection videoUrls={product.videoUrls as string[]} />
        )}

        {/* ── SECTION: Đề xuất ── */}
        <div ref={relatedRef} className="bg-white mt-2 px-4 py-4 max-w-lg mx-auto">
          <h2 className="text-sm font-bold text-gray-800 mb-3">Có thể bạn cũng thích</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {(relatedData?.items ?? [])
              .filter((p) => p.id !== product.id)
              .slice(0, 6)
              .map((p) => {
                const pPrice = Number(p.price);
                const pOriginal = p.originalPrice ? Number(p.originalPrice) : null;
                const pDiscount = pOriginal ? calcDiscount(pOriginal, pPrice) : 0;
                return (
                  <Link key={p.id} href={`/san-pham/${p.slug}`}>
                    <div className="bg-white rounded-xl overflow-hidden border border-gray-100 hover:shadow-md transition-shadow">
                      <div className="relative aspect-square bg-gray-100 overflow-hidden">
                        <img
                          src={(p as any).primaryImageUrl || `https://images.unsplash.com/photo-1556911220-bff31c812dba?w=300&q=80&sig=${p.id}`}
                          alt={p.name}
                          className="w-full h-full object-cover"
                        />
                        {pDiscount > 0 && (
                          <span className="absolute top-1.5 left-1.5 bg-[#ff2d55] text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                            -{pDiscount}%
                          </span>
                        )}
                      </div>
                      <div className="p-2">
                        <p className="text-xs text-gray-700 line-clamp-2 mb-1 leading-snug">{p.name}</p>
                        <div className="flex items-baseline gap-1">
                          <span className="text-sm font-bold text-[#ff2d55]">{formatPrice(pPrice)}</span>
                          {pOriginal && pOriginal > pPrice && (
                            <span className="text-[10px] text-gray-400 line-through">{formatPrice(pOriginal)}</span>
                          )}
                        </div>
                        {p.soldCount > 0 && (
                          <div className="text-[10px] text-gray-400 mt-0.5">Đã bán {p.soldCount}</div>
                        )}
                      </div>
                    </div>
                  </Link>
                );
              })}
          </div>
        </div>

        {/* ── Contact ── */}
        <div className="bg-white mt-2 px-4 py-3 max-w-lg mx-auto">
          <a href="tel:0966388746" className="flex items-center gap-2 text-[#ff2d55] font-medium text-sm">
            <Phone className="w-4 h-4" />
            Gọi tư vấn: 0966.388.746
          </a>
        </div>
      </div>

      {/* ── Fixed Bottom CTA ── */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
        <div className="max-w-lg mx-auto px-4 py-3">
          <div className="flex gap-2">
            {/* Home icon */}
            <Link href="/">
              <button className="flex flex-col items-center justify-center w-12 h-12 border border-gray-200 rounded-xl text-gray-500 hover:bg-gray-50 transition-colors">
                <Home className="w-4 h-4" />
                <span className="text-[9px] mt-0.5">Cửa hàng</span>
              </button>
            </Link>
            {/* Chat */}
            <button className="flex flex-col items-center justify-center w-12 h-12 border border-gray-200 rounded-xl text-gray-500 hover:bg-gray-50 transition-colors">
              <MessageCircle className="w-4 h-4" />
              <span className="text-[9px] mt-0.5">Chat</span>
            </button>
            {/* Add to cart */}
            <Button
              variant="outline"
              className="flex-1 border-[#ff2d55] text-[#ff2d55] hover:bg-[#ff2d55]/5 h-12 rounded-xl font-semibold"
              onClick={handleAddToCart}
              disabled={cartUpsert.isPending}
            >
              <ShoppingCart className="w-4 h-4 mr-1.5" />
              Thêm vào giỏ
            </Button>
            {/* Buy now */}
            <Button
              className="flex-1 bg-[#ff2d55] hover:bg-[#e0264c] text-white h-12 rounded-xl font-semibold active:scale-[0.98] transition-all"
              onClick={handleBuyNow}
              disabled={cartUpsert.isPending}
            >
              Mua ngay
            </Button>
          </div>
        </div>
      </div>
    </div>
    <Footer />

    {/* ── Phone Popup ── */}
    {showPhonePopup && (
      <div className="fixed inset-0 z-[100] flex items-end justify-center" style={{ background: 'rgba(0,0,0,0.5)' }}>
        <div className="bg-white w-full max-w-lg rounded-t-2xl p-6 shadow-2xl animate-in slide-in-from-bottom duration-300">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-gray-900">Nhập số điện thoại</h3>
              <p className="text-xs text-gray-500 mt-0.5">Để sử dụng giỏ hàng và nhận voucher ưu đãi</p>
            </div>
            <button onClick={() => { setShowPhonePopup(false); setPendingAction(null); }} className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
          {phoneStep === "phone" ? (
            <>
              <div className="flex gap-2">
                <div className="flex items-center gap-1.5 border border-gray-200 rounded-xl px-3 py-2.5 text-sm text-gray-600 bg-gray-50">
                  <span>🇻🇳</span> +84
                </div>
                <input
                  type="tel"
                  placeholder="Số điện thoại của bạn"
                  value={phoneInput}
                  onChange={e => setPhoneInput(e.target.value.replace(/\D/g, ""))}
                  onKeyDown={e => e.key === "Enter" && phoneInput.length >= 9 && setPhoneStep("name")}
                  className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#ff2d55]"
                  autoFocus
                />
              </div>
              <Button
                className="w-full mt-3 bg-[#ff2d55] hover:bg-[#e0264c] text-white h-12 rounded-xl font-semibold"
                onClick={() => phoneInput.length >= 9 && setPhoneStep("name")}
                disabled={phoneInput.length < 9}
              >
                Tiếp tục
              </Button>
            </>
          ) : (
            <>
              <p className="text-sm text-gray-600 mb-3">Bạn muốn chúng tôi gọi bạn là gì? <span className="text-gray-400">(tuỳ chọn)</span></p>
              <input
                type="text"
                placeholder="Tên của bạn"
                value={nameInput}
                onChange={e => setNameInput(e.target.value)}
                onKeyDown={e => e.key === "Enter" && loginOrRegister.mutate({ phone: phoneInput, name: nameInput || undefined })}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm outline-none focus:border-[#ff2d55] mb-3"
                autoFocus
              />
              <Button
                className="w-full bg-[#ff2d55] hover:bg-[#e0264c] text-white h-12 rounded-xl font-semibold"
                onClick={() => loginOrRegister.mutate({ phone: phoneInput, name: nameInput || undefined })}
                disabled={loginOrRegister.isPending}
              >
                {loginOrRegister.isPending ? "Đang xử lý..." : "Xác nhận"}
              </Button>
            </>
          )}
          <p className="text-[10px] text-gray-400 text-center mt-3">Thông tin của bạn được bảo mật tuyệt đối</p>
        </div>
      </div>
    )}

    {/* ── Social Proof Toast ── */}
    {socialProof && (
      <div className="fixed bottom-20 left-3 right-3 z-[90] max-w-sm">
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-3 flex items-center gap-3 animate-in slide-in-from-left duration-300">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#ff2d55] to-orange-400 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {socialProof.name.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-gray-800 truncate">{socialProof.name}</p>
            <p className="text-[11px] text-gray-500">vừa đặt đơn hàng trị giá <span className="text-[#ff2d55] font-semibold">{socialProof.amount}</span></p>
          </div>
          <button onClick={() => setSocialProof(null)} className="text-gray-300 hover:text-gray-500 flex-shrink-0">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    )}
    </>
  );
}
