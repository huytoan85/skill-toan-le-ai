"use client";

import React, { useEffect, useRef, useState } from "react";
import { ExternalLink, Play, Volume2 } from "lucide-react";

function parseEmbed(rawUrl: string): {
  embedUrl: string;
  isVertical: boolean;
  isDrive: boolean;
  openUrl: string;
} | null {
  const url = rawUrl.trim();

  // YouTube Shorts
  const shortsMatch = url.match(/youtube\.com\/shorts\/([A-Za-z0-9_-]{6,})/);
  if (shortsMatch?.[1]) {
    return {
      embedUrl: `https://www.youtube.com/embed/${shortsMatch[1]}?rel=0`,
      isVertical: true,
      isDrive: false,
      openUrl: url,
    };
  }

  // Standard YouTube
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  if (ytMatch?.[1]) {
    return {
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`,
      isVertical: false,
      isDrive: false,
      openUrl: url,
    };
  }

  // Google Drive (skill demos are vertical 9:16)
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
  if (driveMatch?.[1]) {
    return {
      embedUrl: `https://drive.google.com/file/d/${driveMatch[1]}/preview`,
      isVertical: true,
      isDrive: true,
      openUrl: `https://drive.google.com/file/d/${driveMatch[1]}/view`,
    };
  }

  return null;
}

export function VideoPlayer({
  url,
  autoPlay = false,
  className = "max-h-[75vh] w-full bg-black object-contain",
}: {
  url: string;
  autoPlay?: boolean;
  className?: string;
}) {
  const embed = parseEmbed(url);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [needsTapToPlay, setNeedsTapToPlay] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    if (embed) return;
    const video = videoRef.current;
    if (!video) return;

    video.muted = false;
    video.volume = 1;
    setIsMuted(false);
    setNeedsTapToPlay(false);

    if (autoPlay) {
      const p = video.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          // Browser blocked unmuted autoplay (e.g. iOS/Chrome/Zalo): ask user for 1 tap
          setNeedsTapToPlay(true);
        });
      }
    }
  }, [url, autoPlay, embed]);

  function handlePlayWithSound() {
    const video = videoRef.current;
    if (!video) return;
    video.muted = false;
    video.volume = 1;
    setIsMuted(false);
    setNeedsTapToPlay(false);
    void video.play();
  }

  if (embed) {
    return (
      <div className="flex w-full flex-col items-center bg-black">
        <div
          className={`mx-auto bg-black ${
            embed.isVertical
              ? "aspect-[9/16] h-[66vh] max-h-[660px] min-w-[300px] w-auto max-w-full"
              : "aspect-video w-full"
          }`}
        >
          <iframe
            src={embed.embedUrl}
            title="Video demo"
            allow="autoplay; fullscreen; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="h-full w-full border-0 bg-black"
          />
        </div>
        {embed.isDrive && (
          <div className="flex w-full items-center justify-between gap-2 border-t border-white/10 bg-[#0b1120] px-3 py-2 text-[11px] text-slate-300">
            <span>Bấm biểu tượng loa ở góc dưới video để bật tiếng</span>
            <a
              href={embed.openUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1 font-semibold text-cyan-400 hover:underline"
            >
              Mở Drive
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative flex w-full items-center justify-center bg-black">
      <video
        ref={videoRef}
        src={url}
        controls
        playsInline
        preload="auto"
        onVolumeChange={(e) => {
          const v = e.currentTarget;
          setIsMuted(v.muted || v.volume === 0);
        }}
        className={className}
      />

      {needsTapToPlay && (
        <button
          type="button"
          onClick={handlePlayWithSound}
          className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-black/55 text-white backdrop-blur-[2px] transition hover:bg-black/45"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-r from-cyan-500 to-indigo-600 shadow-xl shadow-cyan-500/30">
            <Play className="ml-0.5 h-6 w-6 fill-white text-white" />
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/70 px-3.5 py-1 text-xs font-bold">
            <Volume2 className="h-3.5 w-3.5 text-cyan-400" />
            Bấm để phát có tiếng
          </span>
        </button>
      )}

      {!needsTapToPlay && isMuted && (
        <button
          type="button"
          onClick={handlePlayWithSound}
          className="absolute right-3 top-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-black/80 px-3 py-1.5 text-xs font-bold text-cyan-300 shadow-lg backdrop-blur-md hover:bg-black"
        >
          <Volume2 className="h-3.5 w-3.5" />
          Bật tiếng
        </button>
      )}
    </div>
  );
}
