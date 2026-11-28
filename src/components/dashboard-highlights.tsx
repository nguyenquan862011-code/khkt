import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Atom,
  ChevronRight,
  ClipboardCheck,
  Droplets,
  Flame,
  Lightbulb,
  Magnet,
  Medal,
  Target,
  Trophy,
} from "lucide-react";

const focusTopics = [
  { label: "Cơ học", icon: Target, color: "text-[#b9f24a]" },
  { label: "Nhiệt học", icon: Flame, color: "text-[#fb923c]" },
  { label: "Điện học", icon: Magnet, color: "text-[#60a5fa]" },
  { label: "Quang học", icon: Lightbulb, color: "text-[#facc15]" },
  { label: "Vật lý hiện đại", icon: Atom, color: "text-[#c084fc]" },
  { label: "Sóng & Dao động", icon: Droplets, color: "text-[#22d3ee]" },
];

interface DashboardHighlightsProps {
  totalLessons: number;
  completedLabs: number;
  viewedLessons: number;
}

export function DashboardHighlights({
  totalLessons,
  completedLabs,
  viewedLessons,
}: DashboardHighlightsProps) {
  const progress = Math.min(
    100,
    Math.round((completedLabs / Math.max(1, 5)) * 55 + Math.min(45, viewedLessons * 3)),
  );

  return (
    <section className="border-b border-border bg-background px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Bài học trọng tâm */}
        <div className="lab-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8fae9d]">
                Lộ trình học
              </span>
              <h2 className="mt-0.5 text-base font-bold text-foreground">Bài học trọng tâm</h2>
            </div>
            <Link
              to="/mo-phong"
              className="flex size-8 items-center justify-center rounded-full border border-border text-[#b9f24a] transition-colors hover:bg-white/5"
              aria-label="Xem toàn bộ bài học"
            >
              <ArrowRight className="size-4" />
            </Link>
          </div>

          <ul className="space-y-1">
            {focusTopics.map((topic) => {
              const Icon = topic.icon;
              return (
                <li key={topic.label}>
                  <Link
                    to="/mo-phong"
                    className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-white/5"
                  >
                    <span className="flex size-7 items-center justify-center rounded-lg border border-border bg-secondary">
                      <Icon className={`size-3.5 ${topic.color}`} />
                    </span>
                    <span className="flex-1 text-xs font-medium text-[#d7e9df]">{topic.label}</span>
                    <ChevronRight className="size-3.5 text-[#5f8272]" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Luyện tập thông minh */}
        <div className="lab-card flex flex-col justify-between rounded-2xl p-5">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8fae9d]">
              Rèn luyện mỗi ngày
            </span>
            <h2 className="mt-0.5 text-base font-bold text-foreground">Luyện tập thông minh</h2>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Hệ thống câu hỏi trắc nghiệm và tự luận Theo chuyên đề, chấm điểm tức thì và gợi ý
              lộ trình ôn tập phù hợp.
            </p>
          </div>

          <div className="my-4 flex items-center justify-center gap-4">
            <span className="flex size-16 items-center justify-center rounded-2xl border border-[#2c5c40] bg-[#0f3a25] text-[#b9f24a] shadow-[0_10px_30px_-16px_rgba(185,242,74,0.5)]">
              <ClipboardCheck className="size-7" strokeWidth={1.6} />
            </span>
            <span className="flex size-12 items-center justify-center rounded-2xl border border-border bg-[#0a1f16] text-[#6fd39a]">
              <Target className="size-5" strokeWidth={1.6} />
            </span>
          </div>

          <Link
            to="/luyen-tap"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#2c5c40] bg-[#0f3a25] px-4 py-2.5 text-xs font-semibold text-[#d9ffa1] transition-colors hover:bg-[#154b30]"
          >
            Bắt đầu luyện tập <ArrowRight className="size-3.5" />
          </Link>
        </div>

        {/* Thành tích học tập */}
        <div className="lab-card rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#8fae9d]">
                Tiến độ của bạn
              </span>
              <h2 className="mt-0.5 text-base font-bold text-foreground">Thành tích học tập</h2>
            </div>
            <Medal className="size-5 text-[#b9f24a]" />
          </div>

          <div className="flex items-center gap-5">
            <div
              className="relative flex size-24 shrink-0 items-center justify-center rounded-full"
              style={{
                background: `conic-gradient(#b9f24a ${progress * 3.6}deg, #143225 0deg)`,
              }}
              role="img"
              aria-label={`Tiến độ học tập ${progress}%`}
            >
              <div className="flex size-[4.6rem] flex-col items-center justify-center rounded-full bg-[#0a1f16]">
                <span className="text-xl font-extrabold text-foreground">{progress}%</span>
                <span className="text-[9px] uppercase tracking-wider text-[#8fae9d]">hoàn thành</span>
              </div>
            </div>

            <dl className="grid flex-1 grid-cols-2 gap-2">
              <div className="rounded-xl border border-border bg-[#0a1f16] px-2.5 py-2">
                <dt className="text-[10px] text-[#8fae9d]">Bài học</dt>
                <dd className="font-mono text-sm font-bold text-[#d9ffa1]">{totalLessons}+</dd>
              </div>
              <div className="rounded-xl border border-border bg-[#0a1f16] px-2.5 py-2">
                <dt className="text-[10px] text-[#8fae9d]">Lab đã xong</dt>
                <dd className="font-mono text-sm font-bold text-[#d9ffa1]">{completedLabs}/5</dd>
              </div>
              <div className="rounded-xl border border-border bg-[#0a1f16] px-2.5 py-2">
                <dt className="text-[10px] text-[#8fae9d]">Đã xem</dt>
                <dd className="font-mono text-sm font-bold text-[#d9ffa1]">{viewedLessons}</dd>
              </div>
              <div className="rounded-xl border border-border bg-[#0a1f16] px-2.5 py-2">
                <dt className="text-[10px] text-[#8fae9d]">Huy hiệu</dt>
                <dd className="flex items-center gap-1 font-mono text-sm font-bold text-[#d9ffa1]">
                  <Trophy className="size-3.5" /> {completedLabs}
                </dd>
              </div>
            </dl>
          </div>

          <Link
            to="/tai-khoan"
            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#b9f24a] hover:underline"
          >
            Xem chi tiết <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
