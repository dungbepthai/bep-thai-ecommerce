import { useState, useMemo } from "react";
import { useSearch } from "wouter";
import { trpc } from "@/lib/trpc";
import { getSessionId } from "@/lib/utils";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { Package } from "lucide-react";
import StorefrontHeader from "@/components/StorefrontHeader";
import ProductCard from "@/components/ProductCard";

export default function ProductsPage() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const q = params.get("q") ?? "";
  const [sort, setSort] = useState<"featured" | "bestseller" | "newest" | "price_asc" | "price_desc">("featured");
  const sessionId = useMemo(() => getSessionId(), []);

  const { data, isLoading } = trpc.products.list.useQuery({ search: q || undefined, sort, limit: 40 });
  const cartUpsert = trpc.cart.upsert.useMutation({
    onSuccess: () => toast.success("Đã thêm vào giỏ hàng!"),
  });

  const products = data?.items ?? [];

  return (
    <div className="min-h-screen bg-gray-50">
      <StorefrontHeader />
      {q && (
        <div className="bg-white px-4 py-2 border-b border-gray-100 text-sm text-gray-500">
          Kết quả tìm kiếm: <span className="font-medium text-gray-800">"{q}"</span> ({data?.total ?? 0} sản phẩm)
        </div>
      )}
      <div className="bg-white border-b border-gray-100 sticky top-[56px] z-20">
        <div className="container">
          <div className="flex overflow-x-auto py-2 gap-2 scrollbar-hide">
            {[
              { key: "featured", label: "Đề xuất" },
              { key: "bestseller", label: "Bán chạy" },
              { key: "newest", label: "Mới nhất" },
              { key: "price_asc", label: "Giá tăng" },
              { key: "price_desc", label: "Giá giảm" },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setSort(tab.key as typeof sort)}
                className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${sort === tab.key ? "bg-primary text-white" : "bg-gray-100 text-gray-600"}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="container py-3">
        {isLoading ? (
          <div className="grid grid-cols-2 gap-2.5">
            {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-60 rounded-xl" />)}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <Package className="w-12 h-12 mx-auto mb-3 opacity-40" />
            <p>Không tìm thấy sản phẩm</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={(e: React.MouseEvent<HTMLButtonElement>) => {
                  e.preventDefault();
                  e.stopPropagation();
                  cartUpsert.mutate({ sessionId, productId: product.id, quantity: 1 });
                }}
              />
            ))}
          </div>
        )}
      </div>
      <div className="h-4" />
    </div>
  );
}
