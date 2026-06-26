import { useEffect } from "react";
import { Link, useParams } from "wouter";
import { trpc } from "@/lib/trpc";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Calendar, ArrowLeft, BookOpen, Share2 } from "lucide-react";
import StorefrontHeader from "@/components/StorefrontHeader";
import Footer from "@/components/Footer";

export default function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: post, isLoading, error } = trpc.blog.getBySlug.useQuery({ slug: slug ?? "" }, {
    enabled: !!slug,
  });

  // Update document title and meta tags for SEO
  useEffect(() => {
    if (!post) return;
    const title = post.metaTitle || post.title;
    const description = post.metaDescription || post.excerpt || "";

    document.title = `${title} | Bếp Thái`;

    // Meta description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement("meta");
      metaDesc.setAttribute("name", "description");
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute("content", description);

    // OG tags
    const setOg = (property: string, content: string) => {
      let el = document.querySelector(`meta[property="${property}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("property", property);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };
    setOg("og:title", title);
    setOg("og:description", description);
    setOg("og:type", "article");
    setOg("og:url", window.location.href);
    if (post.thumbnail) setOg("og:image", post.thumbnail);

    // Canonical
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", window.location.href);

    return () => {
      document.title = "Bếp Thái - Thiết bị bếp chính hãng";
    };
  }, [post]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <StorefrontHeader />
        <main className="max-w-3xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-3/4" />
            <div className="h-4 bg-gray-200 rounded w-1/4" />
            <div className="h-64 bg-gray-200 rounded-xl" />
            <div className="space-y-2">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-4 bg-gray-200 rounded" style={{ width: `${70 + Math.random() * 30}%` }} />
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-gray-50">
        <StorefrontHeader />
        <main className="max-w-3xl mx-auto px-4 py-16 text-center">
          <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Bài viết không tồn tại</h1>
          <p className="text-gray-500 mb-6">Bài viết bạn tìm kiếm đã bị xóa hoặc không tồn tại.</p>
          <Link href="/blog" className="inline-flex items-center gap-2 text-red-600 font-medium hover:underline">
            <ArrowLeft className="w-4 h-4" /> Quay lại Blog
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const publishDate = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString("vi-VN", { year: "numeric", month: "long", day: "numeric" })
    : new Date(post.createdAt).toLocaleDateString("vi-VN", { year: "numeric", month: "long", day: "numeric" });

  function handleShare() {
    if (navigator.share) {
      navigator.share({ title: post!.title, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Đã sao chép link bài viết!");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <StorefrontHeader />

      <main className="max-w-3xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-red-600 transition-colors">Trang chủ</Link>
          <span>/</span>
          <Link href="/blog" className="hover:text-red-600 transition-colors">Blog</Link>
          <span>/</span>
          <span className="text-gray-800 line-clamp-1">{post.title}</span>
        </nav>

        <article>
          {/* Category */}
          {post.category && (
            <span className="inline-block text-xs font-medium text-red-600 bg-red-50 px-3 py-1 rounded-full mb-4">
              {post.category}
            </span>
          )}

          {/* Title */}
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight mb-4">
            {post.title}
          </h1>

          {/* Meta */}
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
            <div className="flex items-center gap-1.5 text-sm text-gray-500">
              <Calendar className="w-4 h-4" />
              <span>{publishDate}</span>
            </div>
            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-600 transition-colors"
            >
              <Share2 className="w-4 h-4" />
              Chia sẻ
            </button>
          </div>

          {/* Thumbnail */}
          {post.thumbnail && (
            <div className="mb-6 rounded-xl overflow-hidden">
              <img
                src={post.thumbnail}
                alt={post.title}
                className="w-full h-auto max-h-96 object-cover"
              />
            </div>
          )}

          {/* Excerpt */}
          {post.excerpt && (
            <p className="text-lg text-gray-600 leading-relaxed mb-6 font-medium border-l-4 border-red-500 pl-4 bg-red-50 py-3 rounded-r-lg">
              {post.excerpt}
            </p>
          )}

          {/* Content */}
          {post.content ? (
            <div className="prose prose-gray max-w-none blog-content">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  h1: ({ children }) => (
                    <h1 className="text-2xl font-bold text-gray-900 mt-8 mb-4">{children}</h1>
                  ),
                  h2: ({ children }) => (
                    <h2 className="text-xl font-bold text-gray-900 mt-6 mb-3 pb-2 border-b border-gray-200">{children}</h2>
                  ),
                  h3: ({ children }) => (
                    <h3 className="text-lg font-semibold text-gray-800 mt-5 mb-2">{children}</h3>
                  ),
                  h4: ({ children }) => (
                    <h4 className="text-base font-semibold text-gray-800 mt-4 mb-2">{children}</h4>
                  ),
                  p: ({ children }) => (
                    <p className="text-gray-700 leading-relaxed mb-4">{children}</p>
                  ),
                  ul: ({ children }) => (
                    <ul className="list-disc list-inside space-y-1.5 mb-4 text-gray-700 ml-2">{children}</ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="list-decimal list-inside space-y-1.5 mb-4 text-gray-700 ml-2">{children}</ol>
                  ),
                  li: ({ children }) => (
                    <li className="leading-relaxed">{children}</li>
                  ),
                  strong: ({ children }) => (
                    <strong className="font-semibold text-gray-900">{children}</strong>
                  ),
                  em: ({ children }) => (
                    <em className="italic text-gray-700">{children}</em>
                  ),
                  blockquote: ({ children }) => (
                    <blockquote className="border-l-4 border-red-400 pl-4 py-2 bg-red-50 rounded-r-lg my-4 text-gray-700 italic">
                      {children}
                    </blockquote>
                  ),
                  table: ({ children }) => (
                    <div className="overflow-x-auto my-4">
                      <table className="w-full border-collapse text-sm">{children}</table>
                    </div>
                  ),
                  th: ({ children }) => (
                    <th className="border border-gray-300 bg-gray-100 px-3 py-2 text-left font-semibold text-gray-800">{children}</th>
                  ),
                  td: ({ children }) => (
                    <td className="border border-gray-200 px-3 py-2 text-gray-700">{children}</td>
                  ),
                  code: ({ children, className }) => {
                    const isBlock = className?.includes("language-");
                    if (isBlock) {
                      return (
                        <pre className="bg-gray-900 text-gray-100 rounded-lg p-4 overflow-x-auto my-4 text-sm">
                          <code>{children}</code>
                        </pre>
                      );
                    }
                    return (
                      <code className="bg-gray-100 text-red-600 px-1.5 py-0.5 rounded text-sm font-mono">{children}</code>
                    );
                  },
                  a: ({ href, children }) => (
                    <a
                      href={href}
                      target={href?.startsWith("http") ? "_blank" : undefined}
                      rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
                      className="text-red-600 hover:underline"
                    >
                      {children}
                    </a>
                  ),
                  img: ({ src, alt }) => (
                    <img src={src} alt={alt} className="rounded-lg max-w-full h-auto my-4 mx-auto" />
                  ),
                  hr: () => <hr className="border-gray-200 my-6" />,
                }}
              >
                {post.content}
              </ReactMarkdown>
            </div>
          ) : (
            <p className="text-gray-500 italic">Bài viết chưa có nội dung.</p>
          )}
        </article>

        {/* Back link */}
        <div className="mt-10 pt-6 border-t border-gray-200">
          <Link href="/blog" className="inline-flex items-center gap-2 text-red-600 font-medium hover:underline">
            <ArrowLeft className="w-4 h-4" /> Quay lại Blog
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
