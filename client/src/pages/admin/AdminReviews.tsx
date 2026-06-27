import { useState, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Star, CheckCircle, XCircle, Trash2, MessageSquare, Plus, Pencil, Upload, X, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          type="button"
          onMouseEnter={() => setHovered(s)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(s)}
          className="transition-transform hover:scale-110"
        >
          <Star className={`w-6 h-6 ${s <= (hovered || value) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`} />
        </button>
      ))}
    </div>
  );
}

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} className={`w-3.5 h-3.5 ${s <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`} />
      ))}
    </div>
  );
}

type ReviewForm = {
  productId: string;
  customerName: string;
  rating: number;
  comment: string;
  images: string[];
  isVerified: boolean;
};

const EMPTY_FORM: ReviewForm = {
  productId: "",
  customerName: "",
  rating: 5,
  comment: "",
  images: [],
  isVerified: true,
};

export default function AdminReviews() {
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [showDialog, setShowDialog] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ReviewForm>(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const utils = trpc.useUtils();
  const { data: reviews, isLoading, refetch } = trpc.reviews.adminList.useQuery({ status: filter === "all" ? undefined : filter });
  const { data: productsData } = trpc.products.adminList.useQuery({ limit: 500 });
  const productList = productsData?.items ?? [];

  const updateStatus = trpc.reviews.updateStatus.useMutation({
    onSuccess: () => { toast.success("Đã cập nhật trạng thái"); refetch(); },
    onError: () => toast.error("Lỗi khi cập nhật"),
  });

  const deleteReview = trpc.reviews.adminDelete.useMutation({
    onSuccess: () => { toast.success("Đã xóa đánh giá"); refetch(); },
    onError: () => toast.error("Lỗi khi xóa"),
  });

  const createReview = trpc.reviews.adminCreate.useMutation({
    onSuccess: () => {
      toast.success("Đã thêm đánh giá");
      setShowDialog(false);
      setForm(EMPTY_FORM);
      refetch();
    },
    onError: () => toast.error("Lỗi khi thêm đánh giá"),
  });

  const updateReview = trpc.reviews.adminUpdate.useMutation({
    onSuccess: () => {
      toast.success("Đã cập nhật đánh giá");
      setShowDialog(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      refetch();
    },
    onError: () => toast.error("Lỗi khi cập nhật đánh giá"),
  });

  const uploadImage = trpc.reviews.uploadImage.useMutation({
    onError: () => toast.error("Lỗi khi upload ảnh"),
  });

  const handleOpenAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setShowDialog(true);
  };

  const handleOpenEdit = (review: any) => {
    setEditingId(review.id);
    setForm({
      productId: String(review.productId),
      customerName: review.reviewerName ?? review.customerName ?? "",
      rating: review.rating,
      comment: review.content ?? review.comment ?? "",
      images: Array.isArray(review.images) ? review.images : [],
      isVerified: review.isVerified ?? true,
    });
    setShowDialog(true);
  };

  const handleUploadImages = async (files: FileList) => {
    if (form.images.length + files.length > 2) {
      toast.error("Tối đa 2 ảnh mỗi đánh giá");
      return;
    }
    setUploading(true);
    try {
      const newUrls: string[] = [];
      for (const file of Array.from(files)) {
        const reader = new FileReader();
        const base64 = await new Promise<string>((resolve) => {
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.readAsDataURL(file);
        });
        const result = await uploadImage.mutateAsync({ base64, filename: file.name });
        newUrls.push(result.url);
      }
      setForm((f) => ({ ...f, images: [...f.images, ...newUrls].slice(0, 2) }));
      toast.success(`Đã upload ${newUrls.length} ảnh`);
    } catch {
      toast.error("Upload ảnh thất bại");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = () => {
    if (!form.productId) { toast.error("Vui lòng chọn sản phẩm"); return; }
    if (!form.customerName.trim()) { toast.error("Vui lòng nhập tên khách hàng"); return; }
    if (editingId !== null) {
      updateReview.mutate({
        id: editingId,
        customerName: form.customerName,
        rating: form.rating,
        comment: form.comment || undefined,
        images: form.images,
        isVerified: form.isVerified,
      });
    } else {
      createReview.mutate({
        productId: Number(form.productId),
        customerName: form.customerName,
        rating: form.rating,
        comment: form.comment || undefined,
        images: form.images,
        isVerified: form.isVerified,
      });
    }
  };

  const FILTERS = [
    { key: "all", label: "Tất cả" },
    { key: "pending", label: "Chờ duyệt" },
    { key: "approved", label: "Đã duyệt" },
    { key: "rejected", label: "Từ chối" },
  ] as const;

  const isPending = createReview.isPending || updateReview.isPending;

  return (
    <div className="space-y-4">
      {/* Header + Add button */}
      <div className="flex items-center justify-between">
        <div />
        <Button onClick={handleOpenAdd} className="bg-primary hover:bg-primary/90 text-white rounded-xl gap-2">
          <Plus className="w-4 h-4" />
          Thêm đánh giá
        </Button>
      </div>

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
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                        {(review.reviewerName ?? "K").charAt(0)}
                      </div>
                      <span className="text-sm font-medium text-gray-800">{review.reviewerName ?? "Khách hàng"}</span>
                      <StarRating rating={review.rating} />
                      {review.isVerified && (
                        <span className="flex items-center gap-0.5 text-xs text-green-600">
                          <ShieldCheck className="w-3 h-3" />Đã mua
                        </span>
                      )}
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

                    {/* Images */}
                    {Array.isArray(review.images) && review.images.length > 0 && (
                      <div className="flex gap-2 mt-2">
                        {review.images.map((img: string, i: number) => (
                          <img key={i} src={img} alt="" className="w-14 h-14 object-cover rounded-lg border border-gray-200" />
                        ))}
                      </div>
                    )}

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
                    <button
                      onClick={() => handleOpenEdit(review)}
                      className="p-1.5 text-gray-400 hover:text-blue-500 rounded-lg hover:bg-blue-50 transition-colors self-center"
                      title="Sửa đánh giá"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => { if (confirm("Xóa đánh giá này?")) deleteReview.mutate({ id: review.id }); }}
                      className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors self-center"
                      title="Xóa đánh giá"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add/Edit Dialog */}
      <Dialog open={showDialog} onOpenChange={(open) => { if (!open) { setShowDialog(false); setEditingId(null); setForm(EMPTY_FORM); } }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingId !== null ? "Sửa đánh giá" : "Thêm đánh giá"}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Product selector — chỉ hiện khi thêm mới */}
            {editingId === null && (
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Sản phẩm <span className="text-red-500">*</span></label>
                <Select value={form.productId} onValueChange={(v) => setForm((f) => ({ ...f, productId: v }))}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="Chọn sản phẩm..." />
                  </SelectTrigger>
                  <SelectContent>
                    {productList.map((p: any) => (
                      <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Customer name */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Tên khách hàng <span className="text-red-500">*</span></label>
              <Input
                placeholder="VD: Chị Lan A**"
                value={form.customerName}
                onChange={(e) => setForm((f) => ({ ...f, customerName: e.target.value }))}
                className="rounded-xl"
              />
            </div>

            {/* Rating */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Số sao</label>
              <StarPicker value={form.rating} onChange={(v) => setForm((f) => ({ ...f, rating: v }))} />
            </div>

            {/* Comment */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Nội dung đánh giá</label>
              <Textarea
                placeholder="Nhập nội dung đánh giá của khách hàng..."
                value={form.comment}
                onChange={(e) => setForm((f) => ({ ...f, comment: e.target.value }))}
                rows={3}
                className="rounded-xl resize-none"
              />
            </div>

            {/* Images upload */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Ảnh đính kèm (tối đa 2 ảnh)</label>
              <div className="flex gap-2 flex-wrap">
                {form.images.map((url, i) => (
                  <div key={i} className="relative w-20 h-20">
                    <img src={url} alt="" className="w-20 h-20 object-cover rounded-xl border border-gray-200" />
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, images: f.images.filter((_, j) => j !== i) }))}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                {form.images.length < 2 && (
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    className="w-20 h-20 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:border-primary hover:text-primary transition-colors"
                  >
                    {uploading ? (
                      <div className="animate-spin w-4 h-4 border-2 border-primary border-t-transparent rounded-full" />
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mb-1" />
                        <span className="text-xs">Thêm ảnh</span>
                      </>
                    )}
                  </button>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => e.target.files && handleUploadImages(e.target.files)}
              />
            </div>

            {/* Verified toggle */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, isVerified: !f.isVerified }))}
                className={`relative w-10 h-5.5 rounded-full transition-colors ${form.isVerified ? "bg-green-500" : "bg-gray-300"}`}
                style={{ height: "22px" }}
              >
                <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.isVerified ? "translate-x-5" : "translate-x-0.5"}`} />
              </button>
              <span className="text-sm text-gray-700">Đánh dấu "Đã mua hàng"</span>
            </div>
          </div>

          <div className="flex gap-2 justify-end pt-2">
            <Button variant="outline" onClick={() => { setShowDialog(false); setEditingId(null); setForm(EMPTY_FORM); }} className="rounded-xl">
              Hủy
            </Button>
            <Button onClick={handleSubmit} disabled={isPending || uploading} className="bg-primary hover:bg-primary/90 text-white rounded-xl">
              {isPending ? "Đang lưu..." : editingId !== null ? "Lưu thay đổi" : "Thêm đánh giá"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
