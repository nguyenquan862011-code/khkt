import { Link } from "@tanstack/react-router";
import { ArrowUpRight, BookOpen, PenLine, FlaskConical, ListChecks } from "lucide-react";
import type { LessonMeta } from "@/data/curriculum";
import { getLessonTopic } from "@/data/topics";
import { getLessonVisual } from "@/data/visuals";
import { SmartImage } from "@/components/smart-image";

const KIND_META: Record<LessonMeta["kind"], { label: string; tone: string; icon: typeof BookOpen }> = {
  theory: { label: "Lý thuyết", tone: "bg-[#0f7d66] text-white", icon: BookOpen },
  example: { label: "Ví dụ", tone: "bg-[#b45309] text-white", icon: PenLine },
  exercise: { label: "Bài tập", tone: "bg-[#1d4ed8] text-white", icon: ListChecks },
  practice: { label: "Thực hành", tone: "bg-[#7c3aed] text-white", icon: FlaskConical },
  other: { label: "Bài học", tone: "bg-[#0b2b25] text-white", icon: BookOpen },
};

interface LessonCardProps {
  lesson: LessonMeta;
  /** Ẩn phần mô tả chủ đề để thẻ gọn hơn. */
  compact?: boolean;
  className?: string;
}

export function LessonCard({ lesson, compact = false, className = "" }: LessonCardProps) {
  const topic = getLessonTopic(lesson);
  const visual = getLessonVisual(lesson);
  const kind = KIND_META[lesson.kind] ?? KIND_META.other;
  const KindIcon = kind.icon;

  return (
    <Link
      to="/mo-phong/$"
      params={{ _splat: lesson.fullPath }}
      className={`group surface-card flex flex-col overflow-hidden rounded-2xl ${className}`}
      title={lesson.name}
    >
      <div className="relative">
        <SmartImage
          visual={visual}
          className={compact ? "aspect-[16/9]" : "aspect-[4/3]"}
          imageClassName="transition-transform duration-500 group-hover:scale-[1.04]"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
        />
        <div className="pointer-events-none absolute inset-0 photo-scrim opacity-80" aria-hidden="true" />
        <span
          className="absolute left-3 top-3 rounded-full px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider shadow-sm"
          style={{ backgroundColor: topic.accentSoft, color: topic.ink }}
        >
          {topic.name}
        </span>
        <span
          className={`absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold ${kind.tone}`}
        >
          <KindIcon className="size-3" />
          {kind.label}
        </span>
        <span className="absolute bottom-3 right-3 rounded-full bg-white/95 px-2 py-1 font-mono text-[10px] font-semibold text-[#0a3f35]">
          {lesson.grade}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-2 p-4">
        <div className="space-y-1">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-primary">
            {lesson.name}
          </h3>
          {!compact && (
            <p className="line-clamp-1 text-[11px] text-muted-foreground">{lesson.topic}</p>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-border/70 pt-2 text-[11px] text-muted-foreground">
          <span className="truncate">{lesson.lesson}</span>
          <ArrowUpRight className="size-3.5 shrink-0 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </div>
      </div>
    </Link>
  );
}
