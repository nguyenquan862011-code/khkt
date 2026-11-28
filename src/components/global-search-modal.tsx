import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Search,
  X,
  ArrowRight,
  Compass,
  History,
  Calculator,
  FlaskConical,
  BookOpen,
  ListChecks,
  Trophy,
} from "lucide-react";
import { searchLessons } from "@/data/curriculum";
import { ALL_CLASSIC_EXPERIMENTS } from "@/data/classic-experiments";
import { FORMULA_DATABASE } from "@/data/formulas";

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

const QUICK_LINKS = [
  { to: "/mo-phong" as const, label: "Phòng Lab tương tác", icon: FlaskConical },
  { to: "/bai-hoc" as const, label: "Thư viện 777 bài học", icon: BookOpen },
  { to: "/luyen-tap" as const, label: "Luyện tập & chấm điểm", icon: ListChecks },
  { to: "/thanh-tich" as const, label: "Thành tích của tôi", icon: Trophy },
];

export function GlobalSearchModal({ open, onClose }: GlobalSearchModalProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    } else {
      setQuery("");
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return {
        lessons: [],
        experiments: ALL_CLASSIC_EXPERIMENTS.slice(0, 3),
        formulas: FORMULA_DATABASE.slice(0, 3),
      };
    }
    return {
      lessons: searchLessons(query).slice(0, 6),
      experiments: ALL_CLASSIC_EXPERIMENTS.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.scientist.toLowerCase().includes(q) ||
          e.code.toLowerCase().includes(q),
      ).slice(0, 4),
      formulas: FORMULA_DATABASE.filter(
        (f) =>
          f.name.toLowerCase().includes(q) ||
          f.expression.toLowerCase().includes(q) ||
          f.domain.toLowerCase().includes(q),
      ).slice(0, 4),
    };
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#04120e]/60 p-4 pt-16 backdrop-blur-sm sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm nhanh toàn hệ thống"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-border bg-card text-foreground shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-border px-4 py-3.5">
          <Search className="size-4 shrink-0 text-primary" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm bài học, thí nghiệm, công thức…"
            className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
            aria-label="Đóng tìm kiếm"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="max-h-[65vh] space-y-4 overflow-y-auto p-4">
          {!query.trim() && (
            <div className="space-y-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                Đi nhanh
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {QUICK_LINKS.map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      onClick={onClose}
                      className="flex items-center gap-2.5 rounded-xl border border-border bg-secondary/40 px-3 py-2.5 text-xs font-medium hover:border-primary/40"
                    >
                      <Icon className="size-4 text-primary" />
                      <span className="flex-1">{link.label}</span>
                      <ArrowRight className="size-3.5 text-muted-foreground" />
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {results.lessons.length > 0 && (
            <div className="space-y-1.5">
              <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-primary">
                <Compass className="size-3.5" /> Bài học ({results.lessons.length})
              </p>
              {results.lessons.map((l) => (
                <Link
                  key={l.fullPath}
                  to="/mo-phong/$"
                  params={{ _splat: l.fullPath }}
                  onClick={onClose}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-secondary/30 px-3.5 py-2.5 text-xs hover:border-primary/40"
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{l.name}</div>
                    <div className="truncate text-[11px] text-muted-foreground">
                      {l.grade} · {l.topic}
                    </div>
                  </div>
                  <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />
                </Link>
              ))}
            </div>
          )}

          {results.experiments.length > 0 && (
            <div className="space-y-1.5">
              <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-primary">
                <History className="size-3.5" /> Thí nghiệm kinh điển ({results.experiments.length})
              </p>
              {results.experiments.map((e) => (
                <Link
                  key={e.id}
                  to="/thi-nghiem-kinh-dien"
                  onClick={onClose}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-secondary/30 px-3.5 py-2.5 text-xs hover:border-primary/40"
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold">
                      {e.code}: {e.title}
                    </div>
                    <div className="truncate text-[11px] text-muted-foreground">
                      {e.scientist} · {e.year}
                    </div>
                  </div>
                  <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />
                </Link>
              ))}
            </div>
          )}

          {results.formulas.length > 0 && (
            <div className="space-y-1.5">
              <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-primary">
                <Calculator className="size-3.5" /> Công thức ({results.formulas.length})
              </p>
              {results.formulas.map((f) => (
                <Link
                  key={f.id}
                  to="/cong-thuc"
                  onClick={onClose}
                  className="flex items-center justify-between gap-2 rounded-xl border border-border bg-secondary/30 px-3.5 py-2.5 text-xs hover:border-primary/40"
                >
                  <div className="min-w-0">
                    <div className="truncate font-semibold">{f.name}</div>
                    <div className="truncate font-mono text-[11px] text-primary">
                      {f.expression} · {f.domain}
                    </div>
                  </div>
                  <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" />
                </Link>
              ))}
            </div>
          )}

          {query.trim() &&
            results.lessons.length === 0 &&
            results.experiments.length === 0 &&
            results.formulas.length === 0 && (
              <div className="rounded-xl border border-dashed border-border p-8 text-center">
                <Search className="mx-auto size-6 text-muted-foreground/50" />
                <p className="mt-2 text-sm font-medium">Không có kết quả cho “{query}”</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Thử từ khóa ngắn hơn như “sóng”, “điện”, “rơi tự do”.
                </p>
              </div>
            )}
        </div>

        <div className="flex items-center justify-between border-t border-border bg-secondary/30 px-4 py-2.5 text-[10px] text-muted-foreground">
          <span className="font-mono">
            {results.lessons.length + results.experiments.length + results.formulas.length} kết quả
          </span>
          <span className="flex items-center gap-2 font-mono">
            <kbd className="rounded border border-border bg-card px-1.5 py-0.5">Esc</kbd>
            để đóng
          </span>
        </div>
      </div>
    </div>
  );
}
