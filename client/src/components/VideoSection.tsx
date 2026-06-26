import { useState } from "react";

function VideoCard({ url }: { url: string }) {
  const [playing, setPlaying] = useState(false);

  const tiktokMatch = url.match(/tiktok\.com\/@([^/]+)\/video\/(\d+)/);
  const ytMatch = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|embed\/))([-\w]+)/);

  const isShorts = url.includes("/shorts/");

  // TikTok — mở link ngoài vì iframe bị chặn
  if (tiktokMatch) {
    const author = tiktokMatch[1];
    return (
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="relative flex-shrink-0 rounded-xl overflow-hidden cursor-pointer bg-black block"
        style={{ width: 120, height: 213 }}
      >
        <img
          src={`https://placehold.co/120x213/111/fff?text=TikTok`}
          alt="TikTok video"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40">
          <div className="w-10 h-10 rounded-full bg-white/90 flex items-center justify-center shadow mb-1.5">
            <svg viewBox="0 0 24 24" className="w-5 h-5 fill-black ml-0.5">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 px-2 py-1.5 bg-gradient-to-t from-black/80 to-transparent">
          <div className="flex items-center gap-1">
            <svg viewBox="0 0 24 24" className="w-3 h-3 fill-white flex-shrink-0">
              <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.18 8.18 0 004.78 1.52V6.76a4.85 4.85 0 01-1.01-.07z" />
            </svg>
            <span className="text-white text-[10px] truncate">@{author}</span>
          </div>
        </div>
      </a>
    );
  }

  // YouTube / YouTube Shorts
  if (ytMatch) {
    const videoId = ytMatch[1];
    const aspectRatio = isShorts ? "56.25%" : "56.25%";
    const cardWidth = isShorts ? 120 : 180;
    const cardHeight = isShorts ? 213 : 101;

    if (!playing) {
      return (
        <div
          className="relative flex-shrink-0 rounded-xl overflow-hidden cursor-pointer bg-black"
          style={{ width: cardWidth, height: cardHeight }}
          onClick={() => setPlaying(true)}
        >
          <img
            src={`https://img.youtube.com/vi/${videoId}/mqdefault.jpg`}
            alt="YouTube video"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/25">
            <div className="w-10 h-10 rounded-full bg-red-600 flex items-center justify-center shadow">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white ml-0.5">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 px-2 py-1.5 bg-gradient-to-t from-black/70 to-transparent">
            <div className="flex items-center gap-1">
              <svg viewBox="0 0 90 20" className="w-8 h-2 flex-shrink-0">
                <path d="M27.9727 3.12324C27.6435 1.89323 26.6768 0.926623 25.4468 0.597366C23.2197 2.24288e-07 14.285 0 14.285 0C14.285 0 5.35042 2.24288e-07 3.12323 0.597366C1.89323 0.926623 0.926623 1.89323 0.597366 3.12324C2.24288e-07 5.35042 0 10 0 10C0 10 2.24288e-07 14.6496 0.597366 16.8768C0.926623 18.1068 1.89323 19.0734 3.12323 19.4026C5.35042 20 14.285 20 14.285 20C14.285 20 23.2197 20 25.4468 19.4026C26.6768 19.0734 27.6435 18.1068 27.9727 16.8768C28.5701 14.6496 28.5701 10 28.5701 10C28.5701 10 28.5677 5.35042 27.9727 3.12324Z" fill="#FF0000"/>
                <path d="M11.4253 14.2854L18.8477 10.0004L11.4253 5.71533V14.2854Z" fill="white"/>
              </svg>
              <span className="text-white text-[10px]">YouTube</span>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        className="relative flex-shrink-0 rounded-xl overflow-hidden bg-black"
        style={{ width: cardWidth, height: cardHeight }}
      >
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

  // Fallback
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="relative flex-shrink-0 rounded-xl overflow-hidden bg-gray-100 flex items-center justify-center"
      style={{ width: 120, height: 120 }}
    >
      <svg viewBox="0 0 24 24" className="w-8 h-8 fill-gray-400">
        <path d="M8 5v14l11-7z" />
      </svg>
    </a>
  );
}

export default function VideoSection({ videoUrls }: { videoUrls: string[] }) {
  if (!videoUrls || videoUrls.length === 0) return null;

  return (
    <div className="bg-white mt-2 max-w-lg mx-auto">
      <div className="px-4 py-4">
        <h2 className="text-sm font-bold text-gray-800 mb-3">
          Video từ nhà sáng tạo ({videoUrls.length})
        </h2>
        <div
          className="flex gap-2 overflow-x-auto pb-2"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {videoUrls.map((url, idx) => (
            <VideoCard key={idx} url={url} />
          ))}
        </div>
      </div>
    </div>
  );
}
