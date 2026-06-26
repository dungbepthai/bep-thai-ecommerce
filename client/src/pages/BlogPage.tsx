import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { ChevronLeft, ChevronRight, BookOpen, Calendar, ArrowRight } from "lucide-react";
import StorefrontHeader from "@/components/StorefrontHeader";
import Footer from "@/components/Footer";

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

function getCategoryLabel(value: string) {
  return BLOG_CATEGORIES.find((c) => c.value === value)?.label ?? value;
}

export default function BlogPage() {
  const [page, setPage] = useState(1);
  const [activeCategory, setActiveCategory] = useState<string | undefined>(undefined);

  const { data, isLoading } = trpc.blog.list.useQuery({
    page,
    limit: 12,
    category: activeCategory,
  });

  const posts = data?.posts ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / 12);

  function handleCategoryChange(cat: string | undefined) {
    setActiveCategory(cat);
    setPage(1);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <StorefrontHeader />

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* Page header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 text-red-600 text-sm font-medium mb-2">
            <BookOpen className="w-4 h-4" />
            <span>Blog & Kiến thức</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            Bài viết & Hướng dẫn
          </h1>
          <p className="text-gray-500 mt-2">
            Kiến thức về thiết bị bếp, mẹo sử dụng và đánh giá sản phẩm
          </p>
        </div>

        {/* Category filter */}
        <div className="flex gap-2 flex-wrap mb-8 pb-4 border-b border-gray-200">
          <button
            onClick={() => handleCategoryChange(undefined)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
              !activeCategory
                ? "bg-red-600 text-white border-red-600"
                : "bg-white text-gray-600 border-gray-300 hover:border-red-400 hover:text-red-600"
            }`}
          >
            Tất cả
          </button>
          {BLOG_CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => handleCategoryChange(cat.value)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                activeCategory === cat.value
                  ? "bg-red-600 text-white border-red-600"
                  : "bg-white text-gray-600 border-gray-300 hover:border-red-400 hover:text-red-600"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl overflow-hidden animate-pulse">
                <div className="h-48 bg-gray-200" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 rounded w-full" />
                  <div className="h-3 bg-gray-200 rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20 text-gray-400">
            <BookOpen className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium">Chưa có bài viết nào</p>
            <p className="text-sm mt-1">
              {activeCategory ? "Thử chọn chủ đề khác!" : "Hãy quay lại sau!"}
            </p>
          </div>
        ) : (
          <>
            {/* Featured post (first) */}
            {page === 1 && posts[0] && (
              <Link href={`/blog/${posts[0].slug}`} className="block mb-8 group">
                <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                  <div className="md:flex">
                    {posts[0].thumbnail ? (
                      <div className="md:w-1/2 h-56 md:h-auto overflow-hidden">
                        <img
                          src={posts[0].thumbnail}
                          alt={posts[0].title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    ) : (
                      <div className="md:w-1/2 h-56 md:h-auto bg-gradient-to-br from-red-500 to-orange-400 flex items-center justify-center">
                        <BookOpen className="w-16 h-16 text-white opacity-50" />
                      </div>
                    )}
                    <div className="md:w-1/2 p-6 flex flex-col justify-center">
                      <span className="text-xs font-medium text-red-600 bg-red-50 px-2 py-0.5 rounded-full w-fit mb-3">
                        {getCategoryLabel(posts[0].category ?? "blog")}
                      </span>
                      <h2 className="text-xl font-bold text-gray-900 group-hover:text-red-600 transition-colors line-clamp-3 mb-3">
                        {posts[0].title}
                      </h2>
                      {posts[0].excerpt && (
                        <p className="text-gray-500 text-sm line-clamp-3 mb-4">{posts[0].excerpt}</p>
                      )}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-xs text-gray-400">
                          <Calendar className="w-3.5 h-3.5" />
                          {posts[0].publishedAt
                            ? new Date(posts[0].publishedAt).toLocaleDateString("vi-VN")
                            : new Date(posts[0].createdAt).toLocaleDateString("vi-VN")}
                        </div>
                        <span className="text-red-600 text-sm font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                          Đọc tiếp <ArrowRight className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            )}

            {/* Grid of remaining posts */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {(page === 1 ? posts.slice(1) : posts).map((post) => (
                <Link key={post.id} href={`/blog/${post.slug}`} className="block group">
                  <div className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all h-full flex flex-col">
                    {post.thumbnail ? (
                      <div className="h-48 overflow-hidden">
                        <img
                          src={post.thumbnail}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    ) : (
                      <div className="h-48 bg-gradient-to-br from-red-100 to-orange-100 flex items-center justify-center">
                        <BookOpen className="w-10 h-10 text-red-300" />
                      </div>
                    )}
                    <div className="p-4 flex flex-col flex-1">
                      <span className="text-xs font-medium text-red-600 mb-2">
                        {getCategoryLabel(post.category ?? "blog")}
                      </span>
                      <h3 className="font-semibold text-gray-900 group-hover:text-red-600 transition-colors line-clamp-3 flex-1 mb-3">
                        {post.title}
                      </h3>
                      {post.excerpt && (
                        <p className="text-gray-500 text-sm line-clamp-2 mb-3">{post.excerpt}</p>
                      )}
                      <div className="flex items-center gap-1.5 text-xs text-gray-400 mt-auto">
                        <Calendar className="w-3.5 h-3.5" />
                        {post.publishedAt
                          ? new Date(post.publishedAt).toLocaleDateString("vi-VN")
                          : new Date(post.createdAt).toLocaleDateString("vi-VN")}
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-3 mt-10">
                <button
                  onClick={() => setPage(p => p - 1)}
                  disabled={page === 1}
                  className="flex items-center gap-1 px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" /> Trước
                </button>
                <div className="flex gap-1">
                  {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                    const p = i + 1;
                    return (
                      <button
                        key={p}
                        onClick={() => setPage(p)}
                        className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                          page === p ? "bg-red-600 text-white" : "text-gray-600 hover:bg-gray-100"
                        }`}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
                <button
                  onClick={() => setPage(p => p + 1)}
                  disabled={page === totalPages}
                  className="flex items-center gap-1 px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  Sau <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
