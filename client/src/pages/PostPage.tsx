import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { ChevronLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import Footer from "@/components/Footer";

export default function PostPage() {
  const { slug } = useParams<{ slug: string }>();
  const [, navigate] = useLocation();

  const { data: post, isLoading } = trpc.posts.bySlug.useQuery(
    { slug: slug ?? "" },
    { enabled: !!slug, staleTime: 5 * 60 * 1000 }
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="fixed top-0 left-0 right-0 z-50 bg-white border-b h-12 flex items-center px-4">
          <Skeleton className="h-5 w-48" />
        </div>
        <div className="pt-14 px-4 space-y-3">
          <Skeleton className="h-7 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center px-4">
          <p className="text-gray-500 mb-4">Không tìm thấy bài viết</p>
          <button
            onClick={() => navigate("/")}
            className="text-[#ff2d55] text-sm font-medium"
          >
            Về trang chủ
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f5f5]">
      {/* Top nav */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100">
        <div className="flex items-center h-12 px-3 gap-2 max-w-lg mx-auto">
          <button
            onClick={() => navigate("/")}
            className="p-1.5 rounded-full hover:bg-gray-100 transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-700" />
          </button>
          <div className="flex-1 text-sm font-semibold text-gray-800 truncate">
            {post.title}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="pt-14 pb-4 max-w-lg mx-auto">
        <div className="bg-white px-4 py-5">
          <h1 className="text-lg font-bold text-gray-900 mb-4">{post.title}</h1>
          {post.excerpt && (
            <p className="text-sm text-gray-500 mb-4 italic border-l-2 border-[#ff2d55] pl-3">
              {post.excerpt}
            </p>
          )}
          {post.content ? (
            <div
              className="prose prose-sm max-w-none text-gray-700 leading-relaxed
                prose-headings:font-bold prose-headings:text-gray-900
                prose-a:text-[#ff2d55] prose-a:no-underline hover:prose-a:underline
                prose-strong:text-gray-900 prose-li:my-1"
              dangerouslySetInnerHTML={{ __html: post.content.replace(/\n/g, "<br/>") }}
            />
          ) : (
            <p className="text-sm text-gray-400 italic">Nội dung đang được cập nhật...</p>
          )}
        </div>

        <Footer />
      </div>
    </div>
  );
}
