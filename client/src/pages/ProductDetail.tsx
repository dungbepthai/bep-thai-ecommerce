import { useState, useMemo } from "react";
import { useParams, Link, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { formatPrice, calcDiscount, getSessionId } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Star, ShoppingCart, ChevronLeft, Share2, Heart, Shield, Truck, RotateCcw, Phone, ChevronDown, ChevronUp } from "lucide-react";
import StorefrontHeader from "@/components/StorefrontHeader";

type Tab = "overview" | "reviews" | "description" | "related";

const TAB_LABELS: { key: Tab; label: string }[] = [
  { key: "overview", label: "Tổng quan" },
  { key: "reviews", label: "Đánh giá" },
  { key: "description", label: "Mô tả" },
  { key: "related", label: "Đề xuất" },
];

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState<Tab>("overview");
  const [qty, setQty] = useState(1);
  const [showFullDesc, setShowFullDesc] = useState(false);
  const sessionId = useMemo(() => getSessionId(), []);

  const { data, isLoading } = trpc.products.bySlug.useQuery({ slug: slug ?? "" }, { enabled: !!slug });
  const { data: relatedData } = trpc.products.list.useQuery({ limit: 6 });

  const cartUpsert = trpc.cart.upsert.useMutation({
    onSuccess: () => toast.success("Đã thêm vào giỏ hàng!"),
    onError: () => toast.error("Có lỗi xảy ra"),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <StorefrontHeader />
        <div className="container py-4 space-y-4">
          <Skeleton className="aspect-square w-full rounded-xl" />
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-8 w-1/2" />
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

  const handleAddToCart = () => {
    cartUpsert.mutate({ sessionId, productId: product.id, quantity: qty });
  };

  const handleBuyNow = () => {
    cartUpsert.mutate(
      { sessionId, productId: product.id, quantity: qty },
      { onSuccess: () => navigate("/gio-hang") }
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <StorefrontHeader />

      {/* Back button */}
      <div className="bg-white px-4 py-2 flex items-center gap-2 border-b border-gray-100">
        <button onClick={() => navigate("/")} className="flex items-center gap-1 text-gray-500 hover:text-primary transition-colors text-sm">
          <ChevronLeft className="w-4 h-4" />
          Trang chủ
        </button>
        <span className="text-gray-300">/</span>
        <span className="text-xs text-gray-400 truncate">{product.name}</span>
      </div>

      {/* Product Image */}
      <div className="bg-white">
        <div className="relative aspect-square overflow-hidden">
          <img
            src={images[0]?.url ?? `https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600&q=80`}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          {discount > 0 && (
            <div className="absolute top-3 left-3">
              <span className="badge-sale text-sm px-2 py-1">-{discount}%</span>
            </div>
          )}
          <button className="absolute top-3 right-3 bg-white/80 backdrop-blur-sm rounded-full p-2 shadow">
            <Share2 className="w-4 h-4 text-gray-600" />
          </button>
        </div>

        {/* Thumbnail strip */}
        {images.length > 1 && (
          <div className="flex gap-2 px-4 py-2 overflow-x-auto">
            {images.map((img, i) => (
              <div key={img.id} className={`flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden border-2 ${i === 0 ? "border-primary" : "border-gray-200"}`}>
                <img src={img.url} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="bg-white mt-2 px-4 py-4">
        {/* Price */}
        <div className="flex items-baseline gap-2 mb-2">
          <span className="text-2xl font-bold text-primary">{formatPrice(price)}</span>
          {originalPrice && originalPrice > price && (
            <span className="text-sm text-gray-400 line-through">{formatPrice(originalPrice)}</span>
          )}
          {discount > 0 && (
            <span className="badge-sale">-{discount}%</span>
          )}
        </div>

        {/* Name */}
        <h1 className="text-base font-semibold text-gray-800 leading-snug mb-3">{product.name}</h1>

        {/* Rating & Sold */}
        <div className="flex items-center gap-3 text-sm text-gray-500 mb-4">
          <div className="flex items-center gap-1">
            <div className="flex">
              {[1,2,3,4,5].map((s) => (
                <Star key={s} className={`w-3.5 h-3.5 ${s <= Math.round(Number(product.rating ?? 0)) ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`} />
              ))}
            </div>
            <span className="font-medium text-gray-700">{Number(product.rating ?? 0).toFixed(1)}</span>
            <span>({product.reviewCount} đánh giá)</span>
          </div>
          <span className="text-gray-300">|</span>
          <span>Đã bán {product.soldCount}</span>
        </div>

        {/* Trust badges */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { icon: <Shield className="w-4 h-4 text-green-500" />, text: "Bảo hành chính hãng" },
            { icon: <Truck className="w-4 h-4 text-blue-500" />, text: "Lắp đặt tận nơi" },
            { icon: <RotateCcw className="w-4 h-4 text-orange-500" />, text: "Đổi trả 30 ngày" },
          ].map((item, i) => (
            <div key={i} className="flex flex-col items-center text-center gap-1 bg-gray-50 rounded-lg p-2">
              {item.icon}
              <span className="text-[10px] text-gray-500 leading-tight">{item.text}</span>
            </div>
          ))}
        </div>

        {/* Quantity */}
        <div className="flex items-center gap-3 mb-4">
          <span className="text-sm text-gray-600">Số lượng:</span>
          <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
            <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors">-</button>
            <span className="w-10 text-center text-sm font-medium">{qty}</span>
            <button onClick={() => setQty(qty + 1)} className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors">+</button>
          </div>
          <span className="text-xs text-gray-400">Còn {product.stock} sản phẩm</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white mt-2 sticky top-[56px] z-20 border-b border-gray-100">
        <div className="container">
          <div className="flex">
            {TAB_LABELS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex-1 py-3 text-xs font-medium border-b-2 transition-all ${
                  activeTab === tab.key ? "border-primary text-primary" : "border-transparent text-gray-500"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      <div className="bg-white mt-0.5 px-4 py-4">
        {activeTab === "overview" && attrs && (
          <div className="space-y-2">
            <h3 className="font-semibold text-gray-800 mb-3">Thông số kỹ thuật</h3>
            {Object.entries(attrs).map(([key, val]) => (
              <div key={key} className="flex justify-between py-2 border-b border-gray-50 last:border-0">
                <span className="text-sm text-gray-500">{key}</span>
                <span className="text-sm font-medium text-gray-800">{val}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === "reviews" && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 bg-gray-50 rounded-xl p-4">
              <div className="text-center">
                <div className="text-4xl font-bold text-primary">{Number(product.rating ?? 0).toFixed(1)}</div>
                <div className="flex justify-center mt-1">
                  {[1,2,3,4,5].map((s) => (
                    <Star key={s} className={`w-3 h-3 ${s <= Math.round(Number(product.rating ?? 0)) ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`} />
                  ))}
                </div>
                <div className="text-xs text-gray-400 mt-1">{product.reviewCount} đánh giá</div>
              </div>
              <div className="flex-1">
                {[5,4,3,2,1].map((star) => {
                  const count = reviews.filter((r) => r.rating === star).length;
                  const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                  return (
                    <div key={star} className="flex items-center gap-2 mb-1">
                      <span className="text-xs w-3">{star}</span>
                      <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                      <div className="flex-1 bg-gray-200 rounded-full h-1.5">
                        <div className="bg-yellow-400 h-1.5 rounded-full" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs text-gray-400 w-4">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            {reviews.map((review) => (
              <div key={review.id} className="border-b border-gray-50 pb-4 last:border-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                    {review.customerName.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-medium">{review.customerName}</span>
                      {review.isVerified && <span className="text-[10px] bg-green-100 text-green-600 px-1.5 py-0.5 rounded">Đã mua</span>}
                    </div>
                    <div className="flex">
                      {[1,2,3,4,5].map((s) => (
                        <Star key={s} className={`w-3 h-3 ${s <= review.rating ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`} />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{review.comment}</p>
              </div>
            ))}
            {reviews.length === 0 && (
              <p className="text-center text-gray-400 py-8 text-sm">Chưa có đánh giá nào</p>
            )}
          </div>
        )}

        {activeTab === "description" && (
          <div>
            <div
              className={`prose prose-sm max-w-none text-gray-700 ${!showFullDesc ? "max-h-48 overflow-hidden" : ""}`}
              dangerouslySetInnerHTML={{ __html: product.description ?? product.shortDescription ?? "Đang cập nhật..." }}
            />
            <button
              onClick={() => setShowFullDesc(!showFullDesc)}
              className="flex items-center gap-1 text-primary text-sm mt-2 font-medium"
            >
              {showFullDesc ? <><ChevronUp className="w-4 h-4" />Thu gọn</> : <><ChevronDown className="w-4 h-4" />Xem thêm</>}
            </button>
          </div>
        )}

        {activeTab === "related" && (
          <div className="grid grid-cols-2 gap-2.5">
            {(relatedData?.items ?? []).filter((p) => p.id !== product.id).slice(0, 4).map((p) => (
              <Link key={p.id} href={`/san-pham/${p.slug}`}>
                <div className="bg-gray-50 rounded-xl overflow-hidden border border-gray-100">
                  <div className="aspect-square bg-gray-200 overflow-hidden">
                    <img src={`https://images.unsplash.com/photo-1556911220-bff31c812dba?w=300&q=80&sig=${p.id}`} alt={p.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-2">
                    <p className="text-xs text-gray-700 line-clamp-2 mb-1">{p.name}</p>
                    <span className="text-sm font-bold text-primary">{formatPrice(Number(p.price))}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Contact */}
      <div className="bg-white mt-2 px-4 py-3">
        <a href="tel:0966388746" className="flex items-center gap-2 text-primary font-medium text-sm">
          <Phone className="w-4 h-4" />
          Gọi tư vấn: 0966.388.746
        </a>
      </div>

      {/* Bottom CTA */}
      <div className="h-20" />
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50 px-4 py-3">
        <div className="container flex gap-3">
          <Button
            variant="outline"
            className="flex-1 border-primary text-primary hover:bg-primary/5"
            onClick={handleAddToCart}
            disabled={cartUpsert.isPending}
          >
            <ShoppingCart className="w-4 h-4 mr-1.5" />
            Thêm vào giỏ
          </Button>
          <Button
            className="flex-1 bg-primary hover:bg-primary/90 text-white"
            onClick={handleBuyNow}
            disabled={cartUpsert.isPending}
          >
            Mua ngay
          </Button>
        </div>
      </div>
    </div>
  );
}
