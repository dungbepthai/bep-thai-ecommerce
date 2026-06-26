import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { PlusCircle, Pencil, Trash2, Eye, EyeOff, Search, BookOpen } from "lucide-react";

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
  category: "blog",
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

  const utils = trpc.useUtils();
  const { data, isLoading } = trpc.blog.adminList.useQuery({ page, limit: 20 });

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

  const posts = data?.posts ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / 20);

  const filteredPosts = posts.filter((p) => {
    const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase());
    const matchTab = activeTab === "all" || (activeTab === "published" ? p.isPublished : !p.isPublished);
    return matchSearch && matchTab;
  });

  function openCreate() {
    setForm(emptyForm);
    setIsEditing(false);
    setShowModal(true);
  }

  function openEdit(post: typeof posts[0]) {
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

  const publishedCount = posts.filter((p) => p.isPublished).length;
  const draftCount = posts.filter((p) => !p.isPublished).length;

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

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Tìm kiếm bài viết..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2">
          {(["all", "published", "draft"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab
                  ? "bg-red-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {tab === "all" ? "Tất cả" : tab === "published" ? "Đã đăng" : "Nháp"}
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
                  <th className="text-left px-4 py-3 font-medium text-gray-600 hidden md:table-cell">Danh mục</th>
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
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                        {post.category ?? "blog"}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell text-gray-500 text-xs">
                      {post.publishedAt
                        ? new Date(post.publishedAt).toLocaleDateString("vi-VN")
                        : post.createdAt
                        ? new Date(post.createdAt).toLocaleDateString("vi-VN")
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
          <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
            Trước
          </Button>
          <span className="px-3 py-1.5 text-sm text-gray-600">
            {page} / {totalPages}
          </span>
          <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => setPage(p => p + 1)}>
            Sau
          </Button>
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
                <label className="text-sm font-medium text-gray-700 mb-1 block">Danh mục</label>
                <Input
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  placeholder="blog"
                />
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
                <label className="text-xs text-gray-500 mb-1 block">Ngày đăng (tuỳ chọn)</label>
                <Input
                  type="datetime-local"
                  value={form.publishedAt}
                  onChange={(e) => setForm((f) => ({ ...f, publishedAt: e.target.value }))}
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => { setShowModal(false); setForm(emptyForm); }}>
                Hủy
              </Button>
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
