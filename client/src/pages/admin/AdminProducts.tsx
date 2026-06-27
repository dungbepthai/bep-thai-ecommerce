import { useState, useEffect, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Plus, Search, Edit, Trash2, Package, CheckCircle, XCircle, Image, Video, X, Link2, Star } from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Extract TikTok video ID from various URL formats
function extractTikTokId(url: string): string | null {
  const patterns = [
    /tiktok\.com\/@[^/]+\/video\/(\d+)/,
    /tiktok\.com\/v\/(\d+)/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

// Extract YouTube video ID from various URL formats
function extractYouTubeId(url: string): string | null {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([-\w]+)/);
  return m ? m[1] : null;
}

function isValidVideoUrl(url: string) {
  return (
    url.includes("tiktok.com") ||
    url.includes("vm.tiktok.com") ||
    url.includes("vt.tiktok.com") ||
    url.includes("youtube.com") ||
    url.includes("youtu.be")
  );
}

function getVideoPlatform(url: string): "tiktok" | "youtube" | "unknown" {
  if (url.includes("tiktok.com") || url.includes("vm.tiktok.com") || url.includes("vt.tiktok.com")) return "tiktok";
  if (url.includes("youtube.com") || url.includes("youtu.be")) return "youtube";
  return "unknown";
}

export default function AdminProducts() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [editProduct, setEditProduct] = useState<any>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [mediaProduct, setMediaProduct] = useState<any>(null);
  const [reviewProduct, setReviewProduct] = useState<any>(null);
  const utils = trpc.useUtils();
  const limit = 10;

  const { data, isLoading } = trpc.products.adminList.useQuery({ search: search || undefined, limit, offset: page * limit });
  const { data: categories } = trpc.categories.list.useQuery();
  const { data: brands } = trpc.brands.list.useQuery();

  const deleteMutation = trpc.products.delete.useMutation({
    onSuccess: () => { toast.success("Đã xóa sản phẩm"); utils.products.adminList.invalidate(); },
    onError: () => toast.error("Có lỗi xảy ra"),
  });

  const updateMutation = trpc.products.update.useMutation({
    onSuccess: () => { toast.success("Cập nhật thành công"); utils.products.adminList.invalidate(); setEditProduct(null); setMediaProduct(null); },
    onError: () => toast.error("Có lỗi xảy ra"),
  });

  const createMutation = trpc.products.create.useMutation({
    onSuccess: () => { toast.success("Tạo sản phẩm thành công"); utils.products.adminList.invalidate(); setShowCreate(false); },
    onError: (e) => toast.error(e.message),
  });

  const products = data?.items ?? [];
  const total = data?.total ?? 0;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Tìm sản phẩm..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(0); }}
            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-primary"
          />
        </div>
        <Button className="bg-primary text-white gap-1.5" onClick={() => setShowCreate(true)}>
          <Plus className="w-4 h-4" />
          Thêm
        </Button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-3">
            {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-14 w-full" />)}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12 text-gray-400">
            <Package className="w-10 h-10 mx-auto mb-2 opacity-40" />
            <p className="text-sm">Không có sản phẩm nào</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Sản phẩm</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Giá</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Kho</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Đã bán</th>
                  <th className="text-left px-4 py-3 text-xs font-medium text-gray-500">Trạng thái</th>
                  <th className="text-right px-4 py-3 text-xs font-medium text-gray-500">Hành động</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                          <img src={(product as any).primaryImageUrl || `https://images.unsplash.com/photo-1556911220-bff31c812dba?w=80&q=80&sig=${product.id}`} alt="" className="w-full h-full object-cover" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-gray-800 truncate max-w-[160px]">{product.name}</p>
                          <p className="text-xs text-gray-400">{product.sku ?? product.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-primary">{formatPrice(Number(product.price))}</td>
                    <td className="px-4 py-3 text-gray-600">{product.stock}</td>
                    <td className="px-4 py-3 text-gray-600">{product.soldCount}</td>
                    <td className="px-4 py-3">
                      {product.isActive ? (
                        <span className="flex items-center gap-1 text-green-600 text-xs"><CheckCircle className="w-3.5 h-3.5" />Hoạt động</span>
                      ) : (
                        <span className="flex items-center gap-1 text-gray-400 text-xs"><XCircle className="w-3.5 h-3.5" />Ẩn</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {/* Review button */}
                        <button
                          onClick={() => setReviewProduct(product)}
                          className="p-1.5 text-gray-400 hover:text-yellow-500 rounded-lg hover:bg-yellow-50 transition-colors"
                          title="Quản lý đánh giá"
                        >
                          <Star className="w-4 h-4" />
                        </button>
                        {/* Media button */}
                        <button
                          onClick={() => setMediaProduct(product)}
                          className="p-1.5 text-gray-400 hover:text-purple-500 rounded-lg hover:bg-purple-50 transition-colors"
                          title="Quản lý ảnh & video"
                        >
                          <Video className="w-4 h-4" />
                        </button>
                        <button onClick={() => setEditProduct(product)} className="p-1.5 text-gray-400 hover:text-primary rounded-lg hover:bg-primary/5 transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => { if (confirm("Xóa sản phẩm này?")) deleteMutation.mutate({ id: product.id }); }}
                          className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {total > limit && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <span className="text-xs text-gray-400">{total} sản phẩm</span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage(page - 1)}>Trước</Button>
              <Button size="sm" variant="outline" disabled={(page + 1) * limit >= total} onClick={() => setPage(page + 1)}>Sau</Button>
            </div>
          </div>
        )}
      </div>

      {/* Review Dialog */}
      {reviewProduct && (
        <Dialog open={!!reviewProduct} onOpenChange={() => setReviewProduct(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Star className="w-4 h-4 text-yellow-500" />
                Đánh giá — {reviewProduct.name.substring(0, 40)}
              </DialogTitle>
            </DialogHeader>
            <ReviewManager product={reviewProduct} />
          </DialogContent>
        </Dialog>
      )}

      {/* Media Dialog (Ảnh & Video TikTok) */}
      {mediaProduct && (
        <Dialog open={!!mediaProduct} onOpenChange={() => setMediaProduct(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Video className="w-4 h-4 text-purple-500" />
                Ảnh & Video — {mediaProduct.name.substring(0, 40)}
              </DialogTitle>
            </DialogHeader>
            <MediaManager
              product={mediaProduct}
              onSave={(videoUrls) => updateMutation.mutate({ id: mediaProduct.id, videoUrls })}
              isPending={updateMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      )}

      {/* Edit Dialog */}
      {editProduct && (
        <Dialog open={!!editProduct} onOpenChange={() => setEditProduct(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Chỉnh sửa sản phẩm</DialogTitle>
            </DialogHeader>
            <ProductForm
              initialData={editProduct}
              categories={categories ?? []}
              brands={brands ?? []}
              onSubmit={(data) => updateMutation.mutate({ id: editProduct.id, ...data })}
              isPending={updateMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      )}

      {/* Create Dialog */}
      {showCreate && (
        <Dialog open={showCreate} onOpenChange={setShowCreate}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Thêm sản phẩm mới</DialogTitle>
            </DialogHeader>
            <ProductForm
              categories={categories ?? []}
              brands={brands ?? []}
              onSubmit={(data) => createMutation.mutate(data as any)}
              isPending={createMutation.isPending}
            />
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

// ─── Media Manager ─────────────────────────────────────────────────────────────
function MediaManager({ product, onSave, isPending }: {
  product: any;
  onSave: (videoUrls: string[]) => void;
  isPending: boolean;
}) {
  const existingVideos: string[] = Array.isArray(product.videoUrls) ? product.videoUrls : [];
  const [videoUrls, setVideoUrls] = useState<string[]>(existingVideos);
  const [newUrl, setNewUrl] = useState("");
  const [urlError, setUrlError] = useState("");

  // Image upload state
  const [images, setImages] = useState<{ url: string; file?: File; preview: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const utils = trpc.useUtils();

  // Load existing images
  const { data: existingImages } = trpc.products.byId.useQuery({ id: product.id });
  useEffect(() => {
    if (existingImages) {
      // Reset images mỗi khi load xong (kể cả khi không có ảnh)
      setImages((existingImages.images ?? []).map((img: any) => ({ url: img.url, preview: img.url })));
    }
  }, [existingImages]);

  const uploadImageMutation = trpc.products.uploadImage.useMutation();
  const setImagesMutation = trpc.products.setImages.useMutation({
    onSuccess: () => {
      toast.success("Đã lưu ảnh sản phẩm");
      utils.products.adminList.invalidate();
      utils.products.byId.invalidate({ id: product.id });
    },
    onError: (e) => toast.error(e.message),
  });

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setUploading(true);
    const newImgs: { url: string; preview: string }[] = [];
    for (const file of files) {
      try {
        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve((reader.result as string).split(',')[1]);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        const result = await uploadImageMutation.mutateAsync({
          productId: product.id,
          base64,
          mimeType: file.type || 'image/jpeg',
          filename: file.name,
        });
        newImgs.push({ url: result.url, preview: result.url });
      } catch (err: any) {
        toast.error(`Lỗi upload ${file.name}: ${err.message}`);
      }
    }
    setImages(prev => [...prev, ...newImgs]);
    setUploading(false);
    e.target.value = '';
  };

  const removeImage = (idx: number) => {
    setImages(prev => prev.filter((_, i) => i !== idx));
  };

  const dragIdx = useRef<number | null>(null);

  const handleDragStart = (idx: number) => { dragIdx.current = idx; };
  const handleDragOver = (e: React.DragEvent, idx: number) => {
    e.preventDefault();
    if (dragIdx.current === null || dragIdx.current === idx) return;
    setImages(prev => {
      const arr = [...prev];
      const [moved] = arr.splice(dragIdx.current!, 1);
      arr.splice(idx, 0, moved);
      dragIdx.current = idx;
      return arr;
    });
  };
  const handleDragEnd = () => { dragIdx.current = null; };

  const handleSaveImages = () => {
    setImagesMutation.mutate({
      productId: product.id,
      images: images.map(img => ({ url: img.url })),
    });
  };

  const addVideo = () => {
    const url = newUrl.trim();
    if (!url) return;
    if (!isValidVideoUrl(url)) {
      setUrlError("Vui lòng nhập link TikTok hoặc YouTube hợp lệ");
      return;
    }
    if (videoUrls.includes(url)) {
      setUrlError("Link này đã được thêm");
      return;
    }
    setVideoUrls([...videoUrls, url]);
    setNewUrl("");
    setUrlError("");
  };

  const removeVideo = (idx: number) => {
    setVideoUrls(videoUrls.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-4">
      <Tabs defaultValue="videos">
        <TabsList className="w-full">
          <TabsTrigger value="images" className="flex-1 gap-1.5">
            <Image className="w-3.5 h-3.5" />
            Ảnh sản phẩm
          </TabsTrigger>
          <TabsTrigger value="videos" className="flex-1 gap-1.5">
            <Video className="w-3.5 h-3.5" />
            Video
          </TabsTrigger>
        </TabsList>

        {/* Images tab */}
        <TabsContent value="images" className="mt-3 space-y-3">
          {/* Upload zone */}
          <label className="block cursor-pointer">
            <div className="rounded-xl border-2 border-dashed border-orange-200 bg-orange-50 hover:bg-orange-100 transition-colors p-5 text-center">
              {uploading ? (
                <>
                  <div className="w-8 h-8 border-2 border-orange-400 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                  <p className="text-sm text-orange-600">Đang upload...</p>
                </>
              ) : (
                <>
                  <Image className="w-8 h-8 mx-auto mb-2 text-orange-400" />
                  <p className="text-sm font-medium text-orange-700">Chọn ảnh để upload</p>
                  <p className="text-xs text-orange-400 mt-0.5">JPG, PNG, WEBP — tối đa 10MB/ảnh</p>
                </>
              )}
            </div>
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFileSelect}
              disabled={uploading}
            />
          </label>

          {/* Image grid */}
          {images.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {images.map((img, idx) => (
                <div
                  key={idx}
                  draggable
                  onDragStart={() => handleDragStart(idx)}
                  onDragOver={(e) => handleDragOver(e, idx)}
                  onDragEnd={handleDragEnd}
                  className="relative group aspect-square rounded-lg overflow-hidden border border-gray-200 bg-gray-50 cursor-grab active:cursor-grabbing"
                >
                  <img src={img.preview} alt="" className="w-full h-full object-cover pointer-events-none" />
                  {idx === 0 && (
                    <span className="absolute top-1 left-1 bg-orange-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">Chính</span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="absolute top-1 right-1 bg-black/60 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {images.length === 0 && !uploading && (
            <p className="text-xs text-gray-400 text-center">Chưa có ảnh nào. Chọn file để upload.</p>
          )}

          {/* Save images button */}
          <Button
            type="button"
            onClick={handleSaveImages}
            disabled={setImagesMutation.isPending || uploading}
            className="w-full bg-orange-500 hover:bg-orange-600 text-white"
          >
            {setImagesMutation.isPending ? "Đang lưu..." : `Lưu ${images.length} ảnh`}
          </Button>
        </TabsContent>

        {/* Videos tab */}
        <TabsContent value="videos" className="mt-3 space-y-3">
          {/* Add new video */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">
              Thêm link video TikTok / YouTube
            </label>
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Link2 className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                <input
                  type="url"
                  placeholder="https://www.tiktok.com/@user/video/... hoặc https://youtu.be/..."
                  value={newUrl}
                  onChange={(e) => { setNewUrl(e.target.value); setUrlError(""); }}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addVideo())}
                  className="w-full pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-sm outline-none focus:border-purple-400 focus:ring-1 focus:ring-purple-200"
                />
              </div>
              <Button
                type="button"
                onClick={addVideo}
                className="bg-purple-500 hover:bg-purple-600 text-white px-3"
                size="sm"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {urlError && <p className="text-xs text-red-500 mt-1">{urlError}</p>}
            <p className="text-xs text-gray-400 mt-1">
              Hỗ trợ: TikTok (tiktok.com, vm.tiktok.com) · YouTube (youtube.com/watch?v=, youtu.be, youtube.com/shorts)
            </p>
          </div>

          {/* Video list */}
          {videoUrls.length === 0 ? (
            <div className="rounded-lg border border-dashed border-gray-200 p-5 text-center">
              <Video className="w-7 h-7 mx-auto mb-1.5 text-gray-300" />
              <p className="text-sm text-gray-400">Chưa có video nào</p>
              <p className="text-xs text-gray-300 mt-0.5">Thêm link TikTok hoặc YouTube để hiển thị video nhà sáng tạo</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-52 overflow-y-auto">
              {videoUrls.map((url, idx) => {
                const platform = getVideoPlatform(url);
                const ytId = platform === "youtube" ? extractYouTubeId(url) : null;
                const tkId = platform === "tiktok" ? extractTikTokId(url) : null;
                const displayId = ytId || tkId;
                return (
                  <div key={idx} className="flex items-start gap-2 p-2.5 bg-gray-50 rounded-lg border border-gray-100">
                    <div className={`w-8 h-8 rounded flex items-center justify-center flex-shrink-0 mt-0.5 ${platform === "youtube" ? "bg-red-600" : "bg-black"}`}>
                      {platform === "youtube" ? (
                        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white">
                          <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                        </svg>
                      ) : (
                        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white">
                          <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.76a4.85 4.85 0 01-1.01-.07z"/>
                        </svg>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-700 truncate">{url}</p>
                      {displayId && <p className="text-xs text-gray-400 mt-0.5">{platform === "youtube" ? "YouTube" : "TikTok"} ID: {displayId}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeVideo(idx)}
                      className="p-1 text-gray-400 hover:text-red-500 rounded transition-colors flex-shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Save button */}
          <Button
            type="button"
            onClick={() => onSave(videoUrls)}
            className="w-full bg-purple-500 hover:bg-purple-600 text-white"
            disabled={isPending}
          >
            {isPending ? "Đang lưu..." : `Lưu ${videoUrls.length} video`}
          </Button>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ─── Product Form ──────────────────────────────────────────────────────────────
function ProductForm({ initialData, categories, brands, onSubmit, isPending }: {
  initialData?: any;
  categories: any[];
  brands: any[];
  onSubmit: (data: any) => void;
  isPending: boolean;
}) {
  const [form, setForm] = useState({
    name: initialData?.name ?? "",
    slug: initialData?.slug ?? "",
    price: initialData?.price ?? "",
    originalPrice: initialData?.originalPrice ?? "",
    stock: initialData?.stock ?? 0,
    categoryId: initialData?.categoryId ?? "",
    brandId: initialData?.brandId ?? "",
    isActive: initialData?.isActive ?? true,
    isFeatured: initialData?.isFeatured ?? false,
    isNew: initialData?.isNew ?? false,
    shortDescription: initialData?.shortDescription ?? "",
  });

  const inputClass = "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-primary";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...form,
      price: Number(form.price),
      originalPrice: form.originalPrice ? Number(form.originalPrice) : undefined,
      stock: Number(form.stock),
      categoryId: form.categoryId ? Number(form.categoryId) : undefined,
      brandId: form.brandId ? Number(form.brandId) : undefined,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 max-h-[75vh] overflow-y-auto pr-2">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="text-xs text-gray-500 mb-1 block">Tên sản phẩm *</label>
          <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        </div>
        <div className="col-span-2">
          <label className="text-xs text-gray-500 mb-1 block">Slug *</label>
          <input className={inputClass} value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} required />
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Giá bán *</label>
          <input className={inputClass} type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Giá gốc</label>
          <input className={inputClass} type="number" value={form.originalPrice} onChange={(e) => setForm({ ...form, originalPrice: e.target.value })} />
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Tồn kho</label>
          <input className={inputClass} type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} />
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Danh mục</label>
          <select className={inputClass} value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
            <option value="">-- Chọn --</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div className="col-span-2">
          <label className="text-xs text-gray-500 mb-1 block">Thương hiệu</label>
          <select className={inputClass} value={form.brandId} onChange={(e) => setForm({ ...form, brandId: e.target.value })}>
            <option value="">-- Chọn --</option>
            {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </div>
        <div className="col-span-2">
          <label className="text-xs text-gray-500 mb-1 block">Mô tả ngắn (giữ nguyên xuống dòng)</label>
          <textarea
            className={inputClass}
            rows={8}
            style={{ whiteSpace: 'pre-wrap', resize: 'vertical', fontFamily: 'inherit' }}
            value={form.shortDescription}
            onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
            placeholder="Nhập mô tả ngắn. Xuống dòng sẽ được giữ nguyên khi hiển thị..."
          />
        </div>
      </div>
      <div className="flex gap-4">
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
          Hoạt động
        </label>
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input type="checkbox" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />
          Nổi bật
        </label>
        <label className="flex items-center gap-2 text-sm cursor-pointer">
          <input type="checkbox" checked={form.isNew} onChange={(e) => setForm({ ...form, isNew: e.target.checked })} />
          Hàng mới
        </label>
      </div>
      <Button type="submit" className="w-full bg-primary text-white" disabled={isPending}>
        {isPending ? "Đang lưu..." : "Lưu"}
      </Button>
    </form>
  );
}

// ─── Review Manager ─────────────────────────────────────────────────────────────
function ReviewManager({ product }: { product: any }) {
  const utils = trpc.useUtils();
  const { data: reviews, isLoading } = trpc.reviews.list.useQuery({ productId: product.id });
  const createMut = trpc.reviews.adminCreate.useMutation({
    onSuccess: () => { toast.success("Đã thêm đánh giá"); utils.reviews.list.invalidate(); setForm({ customerName: "", rating: 5, comment: "", images: [] }); },
    onError: (e) => toast.error(e.message),
  });
  const deleteMut = trpc.reviews.adminDelete.useMutation({
    onSuccess: () => { toast.success("Đã xóa đánh giá"); utils.reviews.list.invalidate(); },
    onError: () => toast.error("Có lỗi xảy ra"),
  });
  const uploadMut = trpc.reviews.uploadImage.useMutation();

  const [form, setForm] = useState({ customerName: "", rating: 5, comment: "", images: [] as string[] });
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    if (form.images.length + files.length > 2) { toast.error("Tối đa 2 ảnh mỗi đánh giá"); return; }
    setUploading(true);
    const urls: string[] = [];
    for (const file of files) {
      try {
        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        const result = await uploadMut.mutateAsync({ base64, filename: file.name });
        urls.push(result.url);
      } catch (err: any) {
        toast.error(`Lỗi upload: ${err.message}`);
      }
    }
    setForm(prev => ({ ...prev, images: [...prev.images, ...urls].slice(0, 2) }));
    setUploading(false);
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.customerName.trim()) { toast.error("Nhập tên khách hàng"); return; }
    createMut.mutate({ productId: product.id, customerName: form.customerName, rating: form.rating, comment: form.comment || undefined, images: form.images });
  };

  return (
    <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
      {/* Add review form */}
      <form onSubmit={handleSubmit} className="bg-yellow-50 rounded-xl p-4 space-y-3 border border-yellow-100">
        <p className="text-sm font-semibold text-gray-700">Thêm đánh giá mới</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Tên khách hàng *</label>
            <input
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-yellow-400"
              value={form.customerName}
              onChange={e => setForm({ ...form, customerName: e.target.value })}
              placeholder="Nguyễn Văn A"
            />
          </div>
          <div>
            <label className="text-xs text-gray-500 mb-1 block">Số sao</label>
            <div className="flex gap-1 mt-1">
              {[1,2,3,4,5].map(s => (
                <button key={s} type="button" onClick={() => setForm({ ...form, rating: s })}>
                  <Star className={`w-6 h-6 ${s <= form.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`} />
                </button>
              ))}
            </div>
          </div>
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Nội dung đánh giá</label>
          <textarea
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-yellow-400 resize-none"
            rows={3}
            value={form.comment}
            onChange={e => setForm({ ...form, comment: e.target.value })}
            placeholder="Sản phẩm rất tốt, đáng mua..."
          />
        </div>
        {/* Image upload */}
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Ảnh đính kèm (tối đa 2 ảnh)</label>
          <div className="flex gap-2 flex-wrap">
            {form.images.map((url, i) => (
              <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden border border-gray-200">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => setForm(prev => ({ ...prev, images: prev.images.filter((_, j) => j !== i) }))}
                  className="absolute top-0.5 right-0.5 bg-black/60 text-white rounded-full w-4 h-4 flex items-center justify-center text-xs">
                  <X className="w-2.5 h-2.5" />
                </button>
              </div>
            ))}
            {form.images.length < 2 && (
              <label className="w-16 h-16 rounded-lg border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:border-yellow-400 transition-colors">
                {uploading ? <span className="text-xs text-gray-400">...</span> : <><Image className="w-5 h-5 text-gray-400" /><span className="text-[10px] text-gray-400 mt-0.5">Thêm ảnh</span></>}
                <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} disabled={uploading} />
              </label>
            )}
          </div>
        </div>
        <Button type="submit" className="w-full bg-yellow-500 hover:bg-yellow-600 text-white" disabled={createMut.isPending || uploading}>
          {createMut.isPending ? "Đang lưu..." : "Thêm đánh giá"}
        </Button>
      </form>

      {/* Existing reviews */}
      <div>
        <p className="text-sm font-semibold text-gray-700 mb-2">Đánh giá hiện có ({reviews?.length ?? 0})</p>
        {isLoading ? <Skeleton className="h-20 w-full" /> : reviews?.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-4">Chưa có đánh giá nào</p>
        ) : (
          <div className="space-y-2">
            {reviews?.map((r: any) => (
              <div key={r.id} className="flex items-start gap-3 bg-white rounded-xl p-3 border border-gray-100">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-yellow-400 to-orange-400 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {r.customerName.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-gray-800">{r.customerName}</span>
                    <div className="flex gap-0.5">{[1,2,3,4,5].map(s => <Star key={s} className={`w-3 h-3 ${s <= r.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-200"}`} />)}</div>
                    {r.isVerified && <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded font-medium">Đã mua</span>}
                  </div>
                  {r.comment && <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">{r.comment}</p>}
                  {r.images?.length > 0 && (
                    <div className="flex gap-1 mt-1">
                      {r.images.map((img: string, i: number) => (
                        <img key={i} src={img} alt="" className="w-10 h-10 rounded-lg object-cover border border-gray-100" />
                      ))}
                    </div>
                  )}
                </div>
                <button onClick={() => { if (confirm("Xóa đánh giá này?")) deleteMut.mutate({ id: r.id }); }}
                  className="p-1 text-gray-300 hover:text-red-500 rounded transition-colors flex-shrink-0">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
