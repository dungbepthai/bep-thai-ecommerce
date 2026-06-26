import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { PlusCircle, Pencil, Trash2, Eye, EyeOff, Search, BookOpen, Tag, X, ChevronDown } from "lucide-react";

// Blog categories / chủ đề
const BLOG_CATEGORIES = [
  { value: "may-hut-mui", label: "Máy hút mùi" },
  { value: "bep-tu", label: "Bếp từ" },
  { value: "chau-rua", label: "Chậu rửa" },
  { value: "noi-chao", label: "Nồi chảo" },
  { value: "huong-dan", label: "Hướng dẫn sử dụng" },
  { value: "danh-gia", label: "Đánh giá sản phẩm" },
  { value: "khuyen-mai", label: "Khuyến mãi" },
  { value: "tin-tuc", label: "Tin tức" },
  { value: "blog", label: "Blog chung" },
];

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d").replace(/Đ/g, "d")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

type PostForm = {
  id?: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  thumbnail: string;
  category: string;
  isPublished: boolean;
  metaTitle: string;
  metaDescription: string;
  publishedAt: string;
};

const emptyForm: PostForm = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  thumbnail: "",
  category: "may-hut-mui",
  isPublished: false,
  metaTitle: "",
  metaDescription: "",
  publishedAt: "",
};

export default function AdminBlog() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<PostForm>(emptyForm);
  const [isEditing, setIsEditing] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<"all" | "published" | "draft">("all");
  const [activeCategory, setActiveCategory] = useState<string>("all");

  // Product tagging state
  const [editingPostId, setEditingPostId] = useState<number | null>(null);
  const [productSearch, setProductSearch] = useState("");
  const [selectedProductIds, setSelectedProductIds] = useState<number[]>([]);
  const [showProductModal, setShowProductModal] = useState(false);

  const utils = trpc.useUtils();
  const { data, isLoading } = trpc.blog.adminList.useQuery({ page, limit: 20 });

  // Products for tagging
  const { data: productsData } = trpc.products.list.useQuery(
    { search: productSearch || undefined, limit: 20 },
    { enabled: showProductModal }
  );

  // Tagged products for current post
  const { data: taggedProducts, refetch: refetchTagged } = trpc.blog.getPostProducts.useQuery(
    { postId: editingPostId! },
    { enabled: editingPostId !== null }
  );

  useEffect(() => {
    if (taggedProducts) {
      setSelectedProductIds(taggedProducts.map((p) => p.productId));
    }
  }, [taggedProducts]);

  const createMutation = trpc.blog.create.useMutation({
    onSuccess: () => {
      toast.success("Đã tạo bài viết");
      utils.blog.adminList.invalidate();
      setShowModal(false);
      setForm(emptyForm);
    },
    onError: (e) => toast.error(e.message),
  });

  const updateMutation = trpc.blog.update.useMutation({
    onSuccess: () => {
      toast.success("Đã cập nhật bài viết");
      utils.blog.adminList.invalidate();
      setShowModal(false);
      setForm(emptyForm);
    },
    onError: (e) => toast.error(e.message),
  });

  const deleteMutation = trpc.blog.delete.useMutation({
    onSuccess: () => {
      toast.success("Đã xóa bài viết");
      utils.blog.adminList.invalidate();
      setDeleteId(null);
    },
    onError: (e) => toast.error(e.message),
  });

  const togglePublishMutation = trpc.blog.update.useMutation({
    onSuccess: () => utils.blog.adminList.invalidate(),
    onError: (e) => toast.error(e.message),
  });

  const setProductsMutation = trpc.blog.setPostProducts.useMutation({
    onSuccess: () => {
      toast.success("Đã lưu sản phẩm liên quan");
      refetchTagged();
      setShowProductModal(false);
    },
    onError: (e) => toast.error(e.message),
  });

  const allPosts = data?.posts ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / 20);

  const filteredPosts = allPosts.filter((p) => {
    const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase());
    const matchTab = activeTab === "all" || (activeTab === "published" ? p.isPublished : !p.isPublished);
    const matchCat = activeCategory === "all" || p.category === activeCategory;
    return matchSearch && matchTab && matchCat;
  });

  function openCreate() {
    setForm(emptyForm);
    setIsEditing(false);
    setShowModal(true);
  }

  function openEdit(post: typeof allPosts[0]) {
    setForm({
      id: post.id,
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt ?? "",
      content: post.content ?? "",
      thumbnail: post.thumbnail ?? "",
      category: post.category ?? "blog",
      isPublished: post.isPublished ?? false,
      metaTitle: post.metaTitle ?? "",
      metaDescription: post.metaDescription ?? "",
      publishedAt: post.publishedAt ? new Date(post.publishedAt).toISOString().slice(0, 16) : "",
    });
    setIsEditing(true);
    setShowModal(true);
  }

  function openProductTag(postId: number) {
    setEditingPostId(postId);
    setProductSearch("");
    setShowProductModal(true);
  }

  function handleTitleChange(title: string) {
    setForm((f) => ({
      ...f,
      title,
      slug: f.slug || slugify(title),
      metaTitle: f.metaTitle || title,
    }));
  }

  function handleSubmit() {
    if (!form.title.trim() || !form.slug.trim()) {
      toast.error("Tiêu đề và slug không được để trống");
      return;
    }
    const payload = {
      title: form.title,
      slug: form.slug,
      excerpt: form.excerpt || undefined,
      content: form.content || undefined,
      thumbnail: form.thumbnail || undefined,
      category: form.category || "blog",
      isPublished: form.isPublished,
      metaTitle: form.metaTitle || undefined,
      metaDescription: form.metaDescription || undefined,
      publishedAt: form.publishedAt ? new Date(form.publishedAt) : undefined,
    };
    if (isEditing && form.id) {
      updateMutation.mutate({ id: form.id, ...payload });
    } else {
      createMutation.mutate(payload);
    }
  }

  function toggleProduct(productId: number) {
    setSelectedProductIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  }

  function saveProductTags() {
    if (editingPostId === null) return;
    setProductsMutation.mutate({ postId: editingPostId, productIds: selectedProductIds });
  }

  const publishedCount = allPosts.filter((p) => p.isPublished).length;
  const draftCount = allPosts.filter((p) => !p.isPublished).length;

  const getCategoryLabel = (value: string) =>
    BLOG_CATEGORIES.find((c) => c.value === value)?.label ?? value;

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <BookOpen className="w-6 h-6 text-red-600" />
          <div>
            <h1 className="text-xl font-bold text-gray-900">Quản lý Blog</h1>
            <p className="text-sm text-gray-500">{total} bài viết · {publishedCount} đã đăng · {draftCount} nháp</p>
          </div>
        </div>
        <Button onClick={openCreate} className="bg-red-600 hover:bg-red-700 text-white gap-2">
          <PlusCircle className="w-4 h-4" />
          Thêm bài viết
        </Button>
      </div>

      {/* Filters row */}
      <div className="flex flex-col gap-3 mb-4">
        {/* Search + status tabs */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Tìm kiếm bài viết..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {(["all", "published", "draft"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === tab ? "bg-red-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {tab === "all" ? "Tất cả" : tab === "published" ? "Đã đăng" : "Nháp"}
              </button>
            ))}
          </div>
        </div>

        {/* Category filter chips */}
        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setActiveCategory("all")}
            className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
              activeCategory === "all"
                ? "bg-gray-800 text-white border-gray-800"
                : "bg-white text-gray-600 border-gray-300 hover:border-gray-500"
            }`}
          >
            Tất cả chủ đề
          </button>
          {BLOG_CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setActiveCategory(cat.value)}
              className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                activeCategory === cat.value
                  ? "bg-red-600 text-white border-red-600"
                  : "bg-white text-gray-600 border-gray-300 hover:border-red-400"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="text-center py-12 text-gray-500">Đang tải...</div>
      ) : filteredPosts.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Chưa có bài viết nào</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Tiêu đề</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 hidden md:table-cell">Chủ đề</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600 hidden lg:table-cell">Ngày đăng</th>
                  <th className="text-left px-4 py-3 font-medium text-gray-600">Trạng thái</th>
                  <th className="text-right px-4 py-3 font-medium text-gray-600">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredPosts.map((post) => (
                  <tr key={post.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900 line-clamp-2 max-w-xs">{post.title}</div>
                      <div className="text-xs text-gray-400 mt-0.5 font-mono">/blog/{post.slug}</div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-xs bg-red-50 text-red-700 px-2 py-0.5 rounded-full font-medium">
                        {getCategoryLabel(post.category ?? "blog")}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-gray-500 text-xs">
                      {post.publishedAt
                        ? new Date(post.publishedAt).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={post.isPublished ? "default" : "secondary"}
                        className={post.isPublished ? "bg-green-100 text-green-700 hover:bg-green-100" : ""}
                      >
                        {post.isPublished ? "Đã đăng" : "Nháp"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openProductTag(post.id)}
                          className="p-1.5 rounded hover:bg-orange-50 text-gray-500 hover:text-orange-600 transition-colors"
                          title="Gắn sản phẩm"
                        >
                          <Tag className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => togglePublishMutation.mutate({ id: post.id, isPublished: !post.isPublished })}
                          className="p-1.5 rounded hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
                          title={post.isPublished ? "Ẩn bài" : "Đăng bài"}
                        >
                          {post.isPublished ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => openEdit(post)}
                          className="p-1.5 rounded hover:bg-blue-50 text-gray-500 hover:text-blue-600 transition-colors"
                          title="Sửa"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteId(post.id)}
                          className="p-1.5 rounded hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors"
                          title="Xóa"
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
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-4">
          <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Trước</Button>
          <span className="px-3 py-1.5 text-sm text-gray-600">{page} / {totalPages}</span>
          <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>Sau</Button>
        </div>
      )}

      {/* Create/Edit Modal */}
      <Dialog open={showModal} onOpenChange={(open) => { if (!open) { setShowModal(false); setForm(emptyForm); } }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isEditing ? "Sửa bài viết" : "Thêm bài viết mới"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            {/* Title */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Tiêu đề *</label>
              <Input
                value={form.title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Tiêu đề bài viết..."
              />
            </div>

            {/* Slug + Category */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Slug *</label>
                <Input
                  value={form.slug}
                  onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                  placeholder="duong-dan-bai-viet"
                  className="font-mono text-sm"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1 block">Chủ đề</label>
                <div className="relative">
                  <select
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full h-10 px-3 pr-8 rounded-md border border-input bg-background text-sm appearance-none focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {BLOG_CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Excerpt */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Tóm tắt</label>
              <Textarea
                value={form.excerpt}
                onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
                placeholder="Mô tả ngắn về bài viết..."
                rows={3}
              />
            </div>

            {/* Thumbnail */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">Ảnh thumbnail (URL)</label>
              <Input
                value={form.thumbnail}
                onChange={(e) => setForm((f) => ({ ...f, thumbnail: e.target.value }))}
                placeholder="https://..."
              />
              {form.thumbnail && (
                <img src={form.thumbnail} alt="thumbnail" className="mt-2 h-24 rounded object-cover" />
              )}
            </div>

            {/* Content */}
            <div>
              <label className="text-sm font-medium text-gray-700 mb-1 block">
                Nội dung (Markdown)
              </label>
              <Textarea
                value={form.content}
                onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                placeholder={"# Tiêu đề\n\nNội dung bài viết..."}
                rows={18}
                className="font-mono text-sm resize-y"
              />
            </div>

            {/* SEO */}
            <div className="border border-gray-200 rounded-lg p-4 space-y-3">
              <p className="text-sm font-semibold text-gray-700">SEO</p>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Meta Title</label>
                <Input
                  value={form.metaTitle}
                  onChange={(e) => setForm((f) => ({ ...f, metaTitle: e.target.value }))}
                  placeholder="Tiêu đề SEO (60 ký tự)"
                  maxLength={60}
                />
                <p className="text-xs text-gray-400 mt-0.5">{form.metaTitle.length}/60</p>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Meta Description</label>
                <Textarea
                  value={form.metaDescription}
                  onChange={(e) => setForm((f) => ({ ...f, metaDescription: e.target.value }))}
                  placeholder="Mô tả SEO (160 ký tự)"
                  rows={2}
                  maxLength={160}
                />
                <p className="text-xs text-gray-400 mt-0.5">{form.metaDescription.length}/160</p>
              </div>
            </div>

            {/* Publish settings */}
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
                  className="w-4 h-4 rounded border-gray-300 text-red-600"
                />
                <span className="text-sm font-medium text-gray-700">Đăng công khai</span>
              </label>
              <div className="flex-1">
                <label className="text-xs text-gray-500 mb-1 block">Ngày đăng (lịch đăng tự động)</label>
                <Input
                  type="datetime-local"
                  value={form.publishedAt}
                  onChange={(e) => setForm((f) => ({ ...f, publishedAt: e.target.value }))}
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => { setShowModal(false); setForm(emptyForm); }}>Hủy</Button>
              <Button
                onClick={handleSubmit}
                disabled={createMutation.isPending || updateMutation.isPending}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                {createMutation.isPending || updateMutation.isPending
                  ? "Đang lưu..."
                  : isEditing ? "Lưu thay đổi" : "Tạo bài viết"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Product Tag Modal */}
      <Dialog open={showProductModal} onOpenChange={(open) => { if (!open) setShowProductModal(false); }}>
        <DialogContent className="max-w-2xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Tag className="w-5 h-5 text-orange-500" />
              Gắn sản phẩm liên quan
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-500 -mt-1">
            Sản phẩm được gắn sẽ hiển thị trong trang chi tiết sản phẩm đó.
          </p>

          {/* Selected products */}
          {selectedProductIds.length > 0 && (
            <div className="flex flex-wrap gap-2 p-3 bg-orange-50 rounded-lg border border-orange-100">
              <span className="text-xs font-medium text-orange-700 w-full mb-1">Đã chọn ({selectedProductIds.length}):</span>
              {productsData?.items
                .filter((p: { id: number; name: string }) => selectedProductIds.includes(p.id))
                .map((p: { id: number; name: string }) => (
                  <span key={p.id} className="flex items-center gap-1 bg-white border border-orange-200 text-orange-700 text-xs px-2 py-1 rounded-full">
                    {p.name}
                    <button onClick={() => toggleProduct(p.id)} className="hover:text-red-500">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
            </div>
          )}

          {/* Search products */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Tìm sản phẩm..."
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* Product list */}
          <div className="flex-1 overflow-y-auto space-y-1 min-h-0">
            {productsData?.items.map((product) => {
              const isSelected = selectedProductIds.includes(product.id);
              return (
                <button
                  key={product.id}
                  onClick={() => toggleProduct(product.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg text-left transition-colors border ${
                    isSelected
                      ? "bg-orange-50 border-orange-300 text-orange-800"
                      : "bg-white border-gray-100 hover:bg-gray-50"
                  }`}
                >
                  <div className={`w-4 h-4 rounded border-2 flex-shrink-0 flex items-center justify-center ${
                    isSelected ? "bg-orange-500 border-orange-500" : "border-gray-300"
                  }`}>
                    {isSelected && <span className="text-white text-xs">✓</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm truncate">{product.name}</div>
                    <div className="text-xs text-gray-400">{product.slug}</div>
                  </div>
                  <div className="text-sm font-medium text-gray-700 flex-shrink-0">
                    {Number(product.price).toLocaleString("vi-VN")}đ
                  </div>
                </button>
              );
            })}
            {!productsData?.items.length && (
              <div className="text-center py-8 text-gray-400 text-sm">Không tìm thấy sản phẩm</div>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2 border-t">
            <Button variant="outline" onClick={() => setShowProductModal(false)}>Hủy</Button>
            <Button
              onClick={saveProductTags}
              disabled={setProductsMutation.isPending}
              className="bg-orange-500 hover:bg-orange-600 text-white"
            >
              {setProductsMutation.isPending ? "Đang lưu..." : "Lưu sản phẩm liên quan"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <Dialog open={deleteId !== null} onOpenChange={() => setDeleteId(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Xác nhận xóa</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600 mt-2">Bạn có chắc muốn xóa bài viết này? Hành động này không thể hoàn tác.</p>
          <div className="flex justify-end gap-3 mt-4">
            <Button variant="outline" onClick={() => setDeleteId(null)}>Hủy</Button>
            <Button
              variant="destructive"
              onClick={() => deleteId && deleteMutation.mutate({ id: deleteId })}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Đang xóa..." : "Xóa"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
