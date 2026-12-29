"use client";

function parseEmbed(rawUrl: string): {
  embedUrl: string;
  isVertical: boolean;
} | null {
  const url = rawUrl.trim();

  // YouTube Shorts
  const shortsMatch = url.match(/youtube\.com\/shorts\/([A-Za-z0-9_-]{6,})/);
  if (shortsMatch?.[1]) {
    return {
      embedUrl: `https://www.youtube.com/embed/${shortsMatch[1]}?rel=0`,
      isVertical: true,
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
    };
  }

  // Google Drive (skill demos are vertical 9:16)
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
  if (driveMatch?.[1]) {
    return {
      embedUrl: `https://drive.google.com/file/d/${driveMatch[1]}/preview`,
      isVertical: true,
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

  if (embed) {
    return (
      <div
        className={`mx-auto bg-black ${
          embed.isVertical
            ? "aspect-[9/16] h-[68vh] max-h-[680px] w-auto max-w-full"
            : "aspect-video w-full"
        }`}
      >
        <iframe
          src={embed.embedUrl}
          title="Video demo"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="h-full w-full border-0 bg-black"
        />
      </div>
    );
  }

  return (
    <video
      src={url}
      controls
      playsInline
      autoPlay={autoPlay}
      className={className}
    />
  );
}
