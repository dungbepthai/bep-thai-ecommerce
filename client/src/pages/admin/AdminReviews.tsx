import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, CheckCircle, XCircle, Trash2, MessageSquare } from "lucide-react";
import { toast } from "sonner";

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} className={`w-3.5 h-3.5 ${s <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`} />
      ))}
    </div>
  );
}

export default function AdminReviews() {
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");

  const { data: reviews, isLoading, refetch } = trpc.reviews.adminList.useQuery({ status: filter === "all" ? undefined : filter });

  const updateStatus = trpc.reviews.updateStatus.useMutation({
    onSuccess: () => { toast.success("Đã cập nhật trạng thái đánh giá"); refetch(); },
    onError: () => toast.error("Lỗi khi cập nhật"),
  });

  const FILTERS = [
    { key: "all", label: "Tất cả" },
    { key: "pending", label: "Chờ duyệt" },
    { key: "approved", label: "Đã duyệt" },
    { key: "rejected", label: "Từ chối" },
  ] as const;

  return (
    <div className="space-y-4">
      {/* Filter tabs */}
      <div className="bg-white rounded-2xl p-4 shadow-sm">
        <div className="flex gap-2 flex-wrap">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                filter === f.key ? "bg-primary text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Reviews list */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto" />
          </div>
        ) : !reviews || reviews.length === 0 ? (
          <div className="p-12 text-center">
            <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">Không có đánh giá nào</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {reviews.map((review: any) => (
              <div key={review.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    {/* Header */}
                    <div className="flex items-center gap-2 mb-1">
                      <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                        {(review.reviewerName ?? "K").charAt(0)}
                      </div>
                      <span className="text-sm font-medium text-gray-800">{review.reviewerName ?? "Khách hàng"}</span>
                      <StarRating rating={review.rating} />
                      <Badge
                        variant="secondary"
                        className={`text-xs ${
                          review.status === "approved" ? "bg-green-100 text-green-700" :
                          review.status === "rejected" ? "bg-red-100 text-red-700" :
                          "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {review.status === "approved" ? "Đã duyệt" : review.status === "rejected" ? "Từ chối" : "Chờ duyệt"}
                      </Badge>
                    </div>

                    {/* Product */}
                    <p className="text-xs text-gray-400 mb-1">
                      Sản phẩm: <span className="text-primary">{review.productName ?? `#${review.productId}`}</span>
                    </p>

                    {/* Content */}
                    {review.title && <p className="text-sm font-medium text-gray-700 mb-0.5">{review.title}</p>}
                    {review.content && <p className="text-sm text-gray-600 line-clamp-3">{review.content}</p>}

                    {/* Date */}
                    <p className="text-xs text-gray-400 mt-1">
                      {new Date(review.createdAt).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" })}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-1.5 flex-shrink-0">
                    {review.status !== "approved" && (
                      <Button
                        size="sm"
                        className="bg-green-500 hover:bg-green-600 text-white rounded-lg text-xs h-7 px-2.5"
                        onClick={() => updateStatus.mutate({ id: review.id, status: "approved" })}
                        disabled={updateStatus.isPending}
                      >
                        <CheckCircle className="w-3 h-3 mr-1" />Duyệt
                      </Button>
                    )}
                    {review.status !== "rejected" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-red-200 text-red-500 hover:bg-red-50 rounded-lg text-xs h-7 px-2.5"
                        onClick={() => updateStatus.mutate({ id: review.id, status: "rejected" })}
                        disabled={updateStatus.isPending}
                      >
                        <XCircle className="w-3 h-3 mr-1" />Từ chối
                      </Button>
                    )}
                    <button className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors self-center">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
