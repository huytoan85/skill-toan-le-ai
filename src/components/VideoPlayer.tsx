"use client";

function getEmbedUrl(rawUrl: string): string | null {
  const url = rawUrl.trim();

  // YouTube: watch?v=, youtu.be/, shorts/, embed/
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
  );
  if (ytMatch?.[1]) {
    return `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`;
  }

  // Google Drive: drive.google.com/file/d/<ID>/...
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([A-Za-z0-9_-]+)/);
  if (driveMatch?.[1]) {
    return `https://drive.google.com/file/d/${driveMatch[1]}/preview`;
  }

  return null;
}

export function VideoPlayer({
  url,
  autoPlay = false,
  className = "h-full w-full bg-black object-contain",
}: {
  url: string;
  autoPlay?: boolean;
  className?: string;
}) {
  const embedUrl = getEmbedUrl(url);

  if (embedUrl) {
    return (
      <iframe
        src={embedUrl}
        title="Video demo"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="h-full min-h-[240px] w-full border-0 bg-black"
      />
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
