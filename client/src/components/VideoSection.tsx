import { useState } from "react";

function VideoItem({ url }: { url: string }) {
  const [playing, setPlaying] = useState(false);

  const tiktokMatch = url.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/);
  const ytMatch = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([-\w]+)/);

  if (tiktokMatch) {
    const videoId = tiktokMatch[1];
    if (!playing) {
      return (
        <div
          className="relative rounded-2xl overflow-hidden cursor-pointer bg-black"
          style={{ paddingBottom: "177.78%" }}
          onClick={() => setPlaying(true)}
        >
          <img
            src={`https://p16-sign-va.tiktokcdn.com/obj/tos-maliva-p-0068/${videoId}~tplv-tiktokx-share-play.jpeg`}
            alt="TikTok thumbnail"
            className="absolute inset-0 w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                "https://placehold.co/400x711/111/fff?text=TikTok+Video";
            }}
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/30">
            <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center shadow-xl mb-2">
              <svg viewBox="0 0 24 24" className="w-8 h-8 fill-black ml-1">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
            <div className="flex items-center gap-1.5 bg-black/60 rounded-full px-3 py-1">
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-white">
                <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.76a4.85 4.85 0 01-1.01-.07z" />
              </svg>
              <span className="text-white text-xs font-medium">Nhấn để xem video</span>
            </div>
          </div>
        </div>
      );
    }
    return (
      <div className="rounded-2xl overflow-hidden" style={{ paddingBottom: "177.78%", position: "relative" }}>
        <iframe
          src={`https://www.tiktok.com/embed/v2/${videoId}?autoplay=1`}
          className="absolute inset-0 w-full h-full"
          allowFullScreen
          allow="autoplay; encrypted-media"
          style={{ border: "none" }}
        />
      </div>
    );
  }

  if (ytMatch) {
    const videoId = ytMatch[1];
    if (!playing) {
      return (
        <div
          className="relative rounded-2xl overflow-hidden cursor-pointer bg-black"
          style={{ paddingBottom: "56.25%" }}
          onClick={() => setPlaying(true)}
        >
          <img
            src={`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`}
            alt="YouTube thumbnail"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/20">
            <div className="w-16 h-16 rounded-full bg-red-600 flex items-center justify-center shadow-xl">
              <svg viewBox="0 0 24 24" className="w-8 h-8 fill-white ml-1">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </div>
        </div>
      );
    }
    return (
      <div className="rounded-2xl overflow-hidden" style={{ paddingBottom: "56.25%", position: "relative" }}>
        <iframe
          src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
          className="absolute inset-0 w-full h-full"
          allowFullScreen
          allow="autoplay; encrypted-media; picture-in-picture"
          style={{ border: "none" }}
          title="YouTube video"
        />
      </div>
    );
  }

  // Fallback: nút mở link ngoài
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 bg-gray-50 hover:bg-gray-100 transition-colors"
    >
      <div className="w-10 h-10 rounded-lg bg-black flex items-center justify-center flex-shrink-0">
        <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white">
          <path d="M8 5v14l11-7z" />
        </svg>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800">Xem video</p>
        <p className="text-xs text-gray-400 truncate">{url}</p>
      </div>
    </a>
  );
}

export default function VideoSection({ videoUrls }: { videoUrls: string[] }) {
  if (!videoUrls || videoUrls.length === 0) return null;
  return (
    <div className="bg-white mt-2 px-4 py-4 max-w-lg mx-auto">
      <h2 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-black">
          <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.76a4.85 4.85 0 01-1.01-.07z" />
        </svg>
        Video từ nhà sáng tạo
      </h2>
      <div className="space-y-4">
        {videoUrls.map((url, idx) => (
          <VideoItem key={idx} url={url} />
        ))}
      </div>
    </div>
  );
}
