import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Cpu,
  HardDrive,
  Monitor,
  Tag,
} from "lucide-react";
import { ProductArtwork } from "@/components/ProductArtwork";
import { ProductDetailActions } from "@/components/ProductDetailActions";
import { VideoPlayer } from "@/components/VideoPlayer";
import { getProductBySlug, stripDownloadUrl } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const raw = await getProductBySlug(slug);
  if (!raw) notFound();

  const product = stripDownloadUrl(raw);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-28 pt-8">
      <div className="mb-6 flex items-center gap-2 text-xs text-slate-400">
        <Link href="/" className="hover:text-cyan-400">
          Sàn Skill & Tool
        </Link>
        <span>/</span>
        <span>{product.category}</span>
        <span>/</span>
        <span className="truncate text-slate-200">{product.code}</span>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="flex items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-black">
            {product.demoVideoUrl ? (
              <VideoPlayer
                url={product.demoVideoUrl}
                className="max-h-[75vh] w-full bg-black object-contain"
              />
            ) : (
              <div className="aspect-[9/16] max-h-[65vh] w-full max-w-[380px]">
                <ProductArtwork product={product} />
              </div>
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-cyan-500/15 px-2.5 py-1 font-mono text-xs font-bold text-cyan-300">
                {product.code}
              </span>
              <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-300">
                {product.category}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold text-white sm:text-4xl">
              {product.title}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              {product.longDesc}
            </p>
          </div>

          {/* Tech Specs */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="glass-card rounded-2xl p-4">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Tag className="h-3.5 w-3.5 text-cyan-400" />
                Phiên bản
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-white">
                {product.version}
              </div>
            </div>
            <div className="glass-card rounded-2xl p-4">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Monitor className="h-3.5 w-3.5 text-indigo-400" />
                Hệ điều hành
              </div>
              <div className="mt-1 text-sm font-bold text-white">
                {product.osSupport}
              </div>
            </div>
            <div className="glass-card rounded-2xl p-4">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <HardDrive className="h-3.5 w-3.5 text-emerald-400" />
                Đóng gói
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-white">
                {product.fileSize}
              </div>
            </div>
          </div>

          {/* Deliverables */}
          <div className="glass-card rounded-3xl p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <Cpu className="h-5 w-5 text-cyan-400" />
              Mua sản phẩm này bạn nhận được gì?
            </h2>
            <ul className="mt-4 space-y-3">
              {product.deliverables.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm text-slate-200"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {product.techNotes && (
              <div className="mt-5 rounded-2xl border border-amber-400/25 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200">
                <strong className="font-bold">Lưu ý kỹ thuật:</strong>{" "}
                {product.techNotes}
              </div>
            )}
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-cyan-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại Sàn Skill & Tool
          </Link>
        </div>

        <aside className="lg:col-span-4">
          <ProductDetailActions product={product} />
        </aside>
      </div>
    </div>
  );
}
