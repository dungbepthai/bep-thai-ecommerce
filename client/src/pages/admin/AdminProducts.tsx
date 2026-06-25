import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Plus, Search, Edit, Trash2, Package, CheckCircle, XCircle, Image, Video, X, Link2 } from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Extract TikTok video ID from various URL formats
function extractTikTokId(url: string): string | null {
  // https://www.tiktok.com/@user/video/1234567890
  // https://vm.tiktok.com/XXXXXXX/
  // https://vt.tiktok.com/XXXXXXX/
  const patterns = [
    /tiktok\.com\/@[^/]+\/video\/(\d+)/,
    /tiktok\.com\/v\/(\d+)/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  // Short link — return as-is, we'll use oEmbed embed
  return null;
}

function isValidTikTokUrl(url: string) {
  return url.includes("tiktok.com") || url.includes("vm.tiktok.com") || url.includes("vt.tiktok.com");
}

export default function AdminProducts() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [editProduct, setEditProduct] = useState<any>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [mediaProduct, setMediaProduct] = useState<any>(null);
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
                          <img src={`https://images.unsplash.com/photo-1556911220-bff31c812dba?w=80&q=80&sig=${product.id}`} alt="" className="w-full h-full object-cover" />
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
          <DialogContent className="max-w-md">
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
          <DialogContent className="max-w-md">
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

  const addVideo = () => {
    const url = newUrl.trim();
    if (!url) return;
    if (!isValidTikTokUrl(url)) {
      setUrlError("Vui lòng nhập link TikTok hợp lệ (tiktok.com, vm.tiktok.com, vt.tiktok.com)");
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
            Video TikTok
          </TabsTrigger>
        </TabsList>

        {/* Images tab */}
        <TabsContent value="images" className="mt-3">
          <div className="rounded-lg border border-dashed border-gray-200 p-6 text-center">
            <Image className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <p className="text-sm text-gray-500 mb-1">Upload ảnh sản phẩm</p>
            <p className="text-xs text-gray-400">Tính năng upload ảnh đang phát triển.</p>
            <p className="text-xs text-gray-400 mt-1">Hiện tại ảnh được lấy từ Unsplash placeholder.</p>
          </div>
        </TabsContent>

        {/* Videos tab */}
        <TabsContent value="videos" className="mt-3 space-y-3">
          {/* Add new video */}
          <div>
            <label className="text-xs font-medium text-gray-600 mb-1.5 block">
              Thêm link video TikTok
            </label>
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Link2 className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                <input
                  type="url"
                  placeholder="https://www.tiktok.com/@user/video/..."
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
              Hỗ trợ: tiktok.com/@user/video/..., vm.tiktok.com/..., vt.tiktok.com/...
            </p>
          </div>

          {/* Video list */}
          {videoUrls.length === 0 ? (
            <div className="rounded-lg border border-dashed border-gray-200 p-5 text-center">
              <Video className="w-7 h-7 mx-auto mb-1.5 text-gray-300" />
              <p className="text-sm text-gray-400">Chưa có video nào</p>
              <p className="text-xs text-gray-300 mt-0.5">Thêm link TikTok để hiển thị video nhà sáng tạo</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-52 overflow-y-auto">
              {videoUrls.map((url, idx) => {
                const videoId = extractTikTokId(url);
                return (
                  <div key={idx} className="flex items-start gap-2 p-2.5 bg-gray-50 rounded-lg border border-gray-100">
                    <div className="w-8 h-8 rounded bg-black flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-white">
                        <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.76a4.85 4.85 0 01-1.01-.07z"/>
                      </svg>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-700 truncate">{url}</p>
                      {videoId && <p className="text-xs text-gray-400 mt-0.5">Video ID: {videoId}</p>}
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
    <form onSubmit={handleSubmit} className="space-y-3 max-h-96 overflow-y-auto pr-1">
      <div>
        <label className="text-xs text-gray-500 mb-1 block">Tên sản phẩm *</label>
        <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
      </div>
      <div>
        <label className="text-xs text-gray-500 mb-1 block">Slug *</label>
        <input className={inputClass} value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} required />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Giá bán *</label>
          <input className={inputClass} type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required />
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Giá gốc</label>
          <input className={inputClass} type="number" value={form.originalPrice} onChange={(e) => setForm({ ...form, originalPrice: e.target.value })} />
        </div>
      </div>
      <div>
        <label className="text-xs text-gray-500 mb-1 block">Tồn kho</label>
        <input className={inputClass} type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Danh mục</label>
          <select className={inputClass} value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
            <option value="">-- Chọn --</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Thương hiệu</label>
          <select className={inputClass} value={form.brandId} onChange={(e) => setForm({ ...form, brandId: e.target.value })}>
            <option value="">-- Chọn --</option>
            {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="text-xs text-gray-500 mb-1 block">Mô tả ngắn</label>
        <textarea className={inputClass} rows={2} value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} />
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
