import { Link } from "wouter";
import { ShoppingCart, Star } from "lucide-react";
import { formatPrice, calcDiscount } from "@/lib/utils";

interface Product {
  id: number;
  name: string;
  slug: string;
  price: string | number;
  originalPrice?: string | number | null;
  soldCount: number;
  rating?: string | number | null;
  reviewCount: number;
  isNew?: boolean;
  isFeatured?: boolean;
  primaryImageUrl?: string | null;
}

interface ProductCardProps {
  product: Product;
  onAddToCart?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  flashDiscountPercent?: number;
}

export default function ProductCard({ product, onAddToCart, flashDiscountPercent }: ProductCardProps) {
  const price = Number(product.price);
  const originalPrice = product.originalPrice ? Number(product.originalPrice) : null;
  const discount = flashDiscountPercent ?? (originalPrice ? calcDiscount(originalPrice, price) : 0);
  const displayPrice = flashDiscountPercent ? Math.round(price * (1 - flashDiscountPercent / 100)) : price;

  return (
    <Link href={`/san-pham/${product.slug}`}>
      <div className="product-card bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 cursor-pointer">
        {/* Image */}
        <div className="relative aspect-square bg-gray-100 overflow-hidden">
          <img
            src={product.primaryImageUrl || `https://images.unsplash.com/photo-1556911220-bff31c812dba?w=400&q=80&sig=${product.id}`}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            loading="lazy"
          />
          {/* Badges */}
          <div className="absolute top-1.5 left-1.5 flex flex-col gap-1">
            {discount > 0 && (
              <span className="badge-sale">-{discount}%</span>
            )}
            {product.isNew && !discount && (
              <span className="badge-new">Mới</span>
            )}
            {flashDiscountPercent && (
              <span className="badge-flash">⚡ Flash</span>
            )}
          </div>
          {/* Quick Add Button */}
          {onAddToCart && (
            <button
              onClick={onAddToCart}
              className="absolute bottom-1.5 right-1.5 bg-primary text-white rounded-full w-8 h-8 flex items-center justify-center shadow-md hover:bg-primary/90 active:scale-95 transition-all"
            >
              <ShoppingCart className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Info */}
        <div className="p-2.5">
          <p className="text-xs text-gray-700 leading-tight mb-1.5" style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", minHeight: "2.5rem" }}>
            {product.name}
          </p>

          {/* Rating */}
          {product.reviewCount > 0 && (
            <div className="flex items-center gap-1 mb-1.5">
              <div className="flex">
                {[1,2,3,4,5].map((s) => (
                  <Star
                    key={s}
                    className={`w-2.5 h-2.5 ${s <= Math.round(Number(product.rating ?? 0)) ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`}
                  />
                ))}
              </div>
              <span className="text-[10px] text-gray-400">({product.reviewCount})</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-1.5 flex-wrap">
            <span className="price-tag text-sm">{formatPrice(displayPrice)}</span>
            {originalPrice && originalPrice > displayPrice && (
              <span className="text-[10px] text-gray-400 line-through">{formatPrice(originalPrice)}</span>
            )}
          </div>

          {/* Sold count */}
          {product.soldCount > 0 && (
            <p className="text-[10px] text-gray-400 mt-0.5">Đã bán {product.soldCount}</p>
          )}
        </div>
      </div>
    </Link>
  );
}
