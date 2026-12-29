import { Play, Sparkles, Workflow } from "lucide-react";
import type { PublicProduct } from "@/lib/types";

export function ProductArtwork({
  product,
  compact = false,
}: {
  product: Pick<
    PublicProduct,
    | "code"
    | "title"
    | "type"
    | "accentFrom"
    | "accentTo"
    | "coverImage"
    | "status"
    | "version"
  >;
  compact?: boolean;
}) {
  if (product.coverImage) {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#070b14]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.coverImage}
          alt={product.title}
          className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
        />
        {!compact && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/55 text-white shadow-xl backdrop-blur-sm transition-transform duration-300 group-hover:scale-110 sm:h-12 sm:w-12">
              <Play className="ml-0.5 h-5 w-5 fill-white text-white" />
            </div>
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#06080f]/85 to-transparent" />
      </div>
    );
  }

  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden p-3 sm:p-4"
      style={{
        background: `radial-gradient(circle at 85% 15%, ${product.accentFrom}44 0%, transparent 55%), radial-gradient(circle at 15% 85%, ${product.accentTo}44 0%, transparent 55%), linear-gradient(160deg, #0b1120 0%, #05070e 100%)`,
      }}
    >
      {/* Subtle tech grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />

      {/* Top metadata row */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-black/45 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white backdrop-blur-md sm:text-[11px]">
          {product.type === "tool" ? (
            <Workflow className="h-3 w-3 text-cyan-400" />
          ) : (
            <Sparkles className="h-3 w-3 text-indigo-400" />
          )}
          {product.code}
        </span>
        <span className="rounded-lg border border-white/10 bg-black/45 px-2 py-0.5 font-mono text-[10px] text-slate-300 backdrop-blur-md">
          {product.version}
        </span>
      </div>

      {/* Center play/visual node */}
      {!compact && (
        <div className="relative z-10 my-auto flex flex-col items-center justify-center py-4">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-2xl backdrop-blur-md transition-transform duration-300 group-hover:scale-110 sm:h-14 sm:w-14"
            style={{
              boxShadow: `0 0 32px -4px ${product.accentFrom}88`,
            }}
          >
            <Play className="ml-0.5 h-5 w-5 fill-white text-white sm:h-6 sm:w-6" />
          </div>
          <span className="mt-2.5 rounded-full border border-white/10 bg-black/40 px-2.5 py-0.5 text-[10px] font-medium text-slate-300 backdrop-blur">
            {product.status === "coming_soon" ? "Sắp ra mắt" : "Xem demo nhanh"}
          </span>
        </div>
      )}

      {/* Bottom decorative waveform bars */}
      <div className="relative z-10 flex items-end gap-1 opacity-70">
        {[35, 65, 45, 90, 60, 80, 40, 75, 50, 85, 55, 70].map((h, i) => (
          <span
            key={i}
            className="flex-1 rounded-full"
            style={{
              height: `${Math.max(6, Math.round((h / 100) * (compact ? 14 : 22)))}px`,
              background: `linear-gradient(to top, ${product.accentTo}, ${product.accentFrom})`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
