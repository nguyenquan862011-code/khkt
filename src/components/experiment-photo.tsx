import { useEffect, useState } from "react";
import { Camera, ExternalLink, X, ZoomIn } from "lucide-react";
import { getExperimentPhoto, PHOTO_FALLBACK_TEXT } from "@/data/experiment-photos";
import { imageVariants } from "@/data/visuals";
import { SmartImage } from "@/components/smart-image";

interface ExperimentPhotoProps {
  photoId: string;
  aspectClassName?: string;
  compact?: boolean;
  showCaption?: boolean;
  className?: string;
}

export function ExperimentPhoto({
  photoId,
  aspectClassName = "aspect-[16/10]",
  compact = false,
  showCaption = true,
  className,
}: ExperimentPhotoProps) {
  const photo = getExperimentPhoto(photoId);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setZoomed(false);
  }, [photoId]);

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setZoomed(false);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [zoomed]);

  if (!photo) {
    return (
      <div
        className={`flex ${aspectClassName} w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-border bg-secondary/50 px-4 text-center text-xs text-muted-foreground`}
      >
        <Camera className="size-5 opacity-50" />
        <span>{PHOTO_FALLBACK_TEXT}</span>
      </div>
    );
  }

  const visual = {
    ...imageVariants(photo.src),
    alt: photo.title,
    caption: photo.caption,
    credit: `${photo.author} · ${photo.license} · ${photo.sourceName}`,
    isPhoto: photo.kind !== "illustration",
  };

  return (
    <figure
      className={`group overflow-hidden rounded-xl border border-border bg-card ${className ?? ""}`}
    >
      <div className="relative">
        <SmartImage visual={visual} className={`${aspectClassName} w-full`} sizes="(max-width: 768px) 100vw, 33vw" />
        <span className="absolute left-2.5 top-2.5 rounded-md bg-[#07211b]/80 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#c9f17c] backdrop-blur-sm">
          {photo.kind === "illustration" ? "Ảnh minh họa" : "Ảnh thực nghiệm"} · {photo.license}
        </span>
        <button
          type="button"
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            setZoomed(true);
          }}
          aria-label={`Phóng to ảnh: ${photo.title}`}
          className="absolute bottom-2.5 right-2.5 flex size-9 items-center justify-center rounded-lg bg-[#07211b]/75 text-white backdrop-blur-sm transition-colors hover:bg-[#07211b] focus-visible:ring-2 focus-visible:ring-[#c9f17c]"
        >
          <ZoomIn className="size-4" />
        </button>
      </div>

      {zoomed && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={photo.title}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            setZoomed(false);
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-3 bg-[#04120e]/95 p-3 sm:p-6"
        >
          <button
            type="button"
            autoFocus
            aria-label="Đóng ảnh phóng to"
            className="absolute right-3 top-3 flex size-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X className="size-5" />
          </button>
          <img
            src={photo.src}
            alt={photo.title}
            className="max-h-[76vh] max-w-full rounded-lg object-contain"
          />
          <p className="max-w-3xl text-center text-xs leading-relaxed text-white/85">
            <span className="font-semibold text-white">{photo.title}</span> — {photo.caption}
            <span className="mt-1 block font-mono text-[10px] text-white/60">
              {photo.author} · {photo.license} · {photo.sourceName}
            </span>
          </p>
        </div>
      )}

      {showCaption && (
        <figcaption className={`${compact ? "p-3" : "p-4"} space-y-1.5 border-t border-border text-xs`}>
          <div className="line-clamp-1 font-semibold text-foreground">{photo.title}</div>
          {!compact && (
            <p className="line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">
              {photo.caption}
            </p>
          )}
          <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-muted-foreground">
            <span className="truncate">{photo.author}</span>
            <a
              href={photo.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 text-primary hover:underline"
            >
              <span>{photo.sourceName}</span>
              <ExternalLink className="size-2.5" />
            </a>
          </div>
        </figcaption>
      )}
    </figure>
  );
}
