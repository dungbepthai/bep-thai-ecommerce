import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, FileText, Eye, Edit2, Trash2, Calendar } from "lucide-react";
import { toast } from "sonner";

export default function AdminBlog() {
  const { data: postsData, isLoading } = trpc.posts.adminList.useQuery();
  const posts = (postsData as any)?.items ?? postsData ?? [];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="bg-white rounded-2xl p-4 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-gray-800">Quản lý bài viết</h2>
          <p className="text-xs text-gray-500 mt-0.5">Blog, tin tức, hướng dẫn sử dụng sản phẩm</p>
        </div>
        <Button
          className="bg-primary text-white rounded-xl text-sm"
          onClick={() => toast.info("Tính năng soạn thảo bài viết sẽ sớm ra mắt")}
        >
          <Plus className="w-4 h-4 mr-1.5" />Viết bài mới
        </Button>
      </div>

      {/* Posts list */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto" />
          </div>
        ) : !posts || (posts as any[]).length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm font-medium">Chưa có bài viết nào</p>
            <p className="text-gray-400 text-xs mt-1">Hãy viết bài đầu tiên để thu hút khách hàng</p>
            <Button
              className="mt-4 bg-primary text-white rounded-xl text-sm"
              onClick={() => toast.info("Tính năng soạn thảo bài viết sẽ sớm ra mắt")}
            >
              <Plus className="w-4 h-4 mr-1.5" />Tạo bài viết đầu tiên
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {(posts as any[]).map((post: any) => (
              <div key={post.id} className="p-4 flex items-start gap-4">
                {post.thumbnail && (
                  <img
                    src={post.thumbnail}
                    alt={post.title}
                    className="w-20 h-14 rounded-lg object-cover flex-shrink-0"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-800 text-sm line-clamp-1">{post.title}</h3>
                      {post.excerpt && (
                        <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{post.excerpt}</p>
                      )}
                      <div className="flex items-center gap-3 mt-1.5">
                        <div className="flex items-center gap-1 text-xs text-gray-400">
                          <Calendar className="w-3 h-3" />
                          {new Date(post.createdAt).toLocaleDateString("vi-VN")}
                        </div>
                        {post.viewCount !== undefined && (
                          <div className="flex items-center gap-1 text-xs text-gray-400">
                            <Eye className="w-3 h-3" />
                            {post.viewCount?.toLocaleString() ?? 0} lượt xem
                          </div>
                        )}
                        <Badge
                          variant="secondary"
                          className={`text-xs ${post.isPublished ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}
                        >
                          {post.isPublished ? "Đã đăng" : "Nháp"}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      <button
                        className="p-1.5 text-gray-400 hover:text-primary rounded-lg hover:bg-primary/10 transition-colors"
                        onClick={() => toast.info("Tính năng chỉnh sửa bài viết sẽ sớm ra mắt")}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
                        onClick={() => toast.info("Tính năng xóa bài viết sẽ sớm ra mắt")}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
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
