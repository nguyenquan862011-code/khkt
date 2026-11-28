import React from "react";
import { Link } from "@tanstack/react-router";
import { PanelLeft, ChevronRight, Home, Grid, BookOpen } from "lucide-react";
import type { LessonMeta } from "@/data/curriculum";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { AudioController } from "@/components/audio-controller";

interface LessonHeaderProps {
  lesson?: LessonMeta;
  onToggleSidebar: () => void;
  isSidebarOpen: boolean;
}

export function LessonHeader({ lesson, onToggleSidebar, isSidebarOpen }: LessonHeaderProps) {
  return (
    <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-header-bg px-3 text-foreground backdrop-blur-xl md:px-4">
      <div className="flex min-w-0 items-center gap-2 md:gap-3">
        <button
          onClick={onToggleSidebar}
          className={`flex size-8.5 items-center justify-center rounded-lg border transition-colors ${
            isSidebarOpen
              ? "border-primary/35 bg-primary/10 text-primary"
              : "border-border bg-card text-muted-foreground hover:text-foreground"
          }`}
          title="Ẩn / hiện giáo trình (Phím B)"
          aria-label="Ẩn / hiện giáo trình"
        >
          <PanelLeft className="size-4" />
        </button>

        <Link
          to="/"
          className="flex shrink-0 items-center gap-2 rounded-md focus-visible:ring-2 focus-visible:ring-ring"
          title="Trường THPT Tam Giang — Về trang chủ"
        >
          <Logo size="sm" />
        </Link>

        <span className="hidden h-5 w-px bg-border md:block" aria-hidden="true" />

        {lesson && (
          <nav className="min-w-0 flex-1" aria-label="Vị trí bài học">
            <ol className="flex min-w-0 items-center gap-1 text-xs">
              <li className="hidden shrink-0 items-center gap-1 text-muted-foreground xl:flex">
                <span>{lesson.grade}</span>
                <ChevronRight className="size-3 opacity-50" />
              </li>
              <li className="hidden shrink-0 items-center gap-1 text-muted-foreground lg:flex">
                <span className="max-w-28 truncate">{lesson.part}</span>
                <ChevronRight className="size-3 opacity-50" />
              </li>
              <li className="hidden shrink-0 items-center gap-1 text-muted-foreground md:flex">
                <span className="max-w-36 truncate">{lesson.lesson}</span>
                <ChevronRight className="size-3 opacity-50" />
              </li>
              <li className="flex min-w-0 items-center gap-1.5 font-medium">
                <span
                  className="truncate text-xs font-semibold text-primary sm:text-sm"
                  title={lesson.name}
                >
                  {lesson.name}
                </span>
              </li>
            </ol>
          </nav>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <span className="hidden sm:inline-flex">
          <AudioController />
        </span>
        <ThemeToggle />
        <Link
          to="/bai-hoc"
          className="hidden h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground sm:flex"
          title="Thư viện bài học"
        >
          <BookOpen className="size-3.5" />
          <span>Tài liệu</span>
        </Link>
        <Link
          to="/mo-phong"
          className="flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40"
          title="Tất cả mô phỏng"
        >
          <Grid className="size-3.5 text-primary" />
          <span className="hidden sm:inline">Phòng Lab</span>
        </Link>
        <Link
          to="/"
          className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          title="Về trang chủ"
        >
          <Home className="size-4" />
        </Link>
      </div>
    </header>
  );
}
