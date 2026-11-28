import { useState } from "react";
import type { VisualAsset } from "@/data/visuals";
import { cn } from "@/lib/utils";

interface SmartImageProps {
  visual: VisualAsset;
  alt?: string;
  className?: string;
  imageClassName?: string;
  /** Hero/banner images should load eagerly with high priority. */
  eager?: boolean;
  sizes?: string;
  /** Hiển thị nhãn "Ảnh thực nghiệm" / "Ảnh minh họa". */
  showBadge?: boolean;
}

/**
 * Ảnh responsive: AVIF → WebP → JPEG, lazy-load mặc định,
 * giữ tỉ lệ khung để tránh layout shift.
 */
export function SmartImage({
  visual,
  alt,
  className,
  imageClassName,
  eager = false,
  sizes,
  showBadge = false,
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={cn("relative overflow-hidden bg-secondary", className)}>
      <picture>
        {!failed && <source type="image/avif" srcSet={visual.avif} sizes={sizes} />}
        {!failed && <source type="image/webp" srcSet={visual.webp} sizes={sizes} />}
        <img
          src={visual.src}
          alt={alt ?? visual.alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          fetchPriority={eager ? "high" : "auto"}
          onError={() => setFailed(true)}
          className={cn("size-full object-cover", imageClassName)}
        />
      </picture>

      {showBadge && (
        <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0a3f35] shadow-sm backdrop-blur">
          <span className="size-1.5 rounded-full bg-[#0f7d66]" aria-hidden="true" />
          {visual.isPhoto ? "Ảnh thực nghiệm" : "Ảnh minh họa"}
        </span>
      )}
    </div>
  );
}
