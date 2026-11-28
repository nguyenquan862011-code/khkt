import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Maximize2,
  Minimize2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  CheckCircle2,
  Trophy,
  History,
  X,
  FileCheck,
  AlertCircle,
  Trash2,
  HelpCircle,
  RefreshCw,
  Star,
  StickyNote,
  Sliders,
  Target,
  FlaskConical,
  ClipboardList,
} from "lucide-react";
import type { LessonMeta } from "@/data/curriculum";
import {
  saveSubmission,
  getSubmissionsHistory,
  clearSubmissionsHistory,
  type StoredSubmission,
  type SubmissionPayload,
} from "@/lib/submission-service";
import {
  getLearningState,
  markLessonViewed,
  saveStudyNote,
  subscribeLearningState,
  toggleFavoriteItem,
} from "@/lib/learning-store";
import type { SimulationDomainId } from "@/lib/physics-simulations";
import { recordAttempt } from "@/lib/account/sync";
import { InteractivePhysicsLab } from "@/components/interactive-physics-lab";
import { LessonContentView } from "@/components/lesson-content-view";
import { getLessonContent } from "@/data/lessons";
import { SmartImage } from "@/components/smart-image";
import { getLessonVisual } from "@/data/visuals";
import { getLessonTopic } from "@/data/topics";
import { LAB_BRIEFS } from "@/data/lab-briefs";

function mapLessonToDomain(lesson: LessonMeta): SimulationDomainId {
  const hay = `${lesson.part} ${lesson.topic} ${lesson.name}`.toLowerCase();
  if (hay.includes("quang") || hay.includes("lăng kính") || hay.includes("thấu kính")) {
    return "quang-hoc";
  }
  if (hay.includes("điện") || hay.includes("từ") || hay.includes("ohm")) {
    return "dien-tu";
  }
  if (hay.includes("nhiệt") || hay.includes("khí")) {
    return "nhiet-hoc";
  }
  if (hay.includes("dao động") || hay.includes("sóng") || hay.includes("giao thoa")) {
    return "dao-dong-song";
  }
  return "co-hoc";
}

interface SimulationViewerProps {
  lesson: LessonMeta;
  onToggleSidebar?: () => void;
}

export function SimulationViewer({ lesson, onToggleSidebar }: SimulationViewerProps) {
  const navigate = useNavigate();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Submissions and Grading state
  const [submissions, setSubmissions] = useState<StoredSubmission[]>([]);
  const [activeResult, setActiveResult] = useState<StoredSubmission | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");

  // Load history, track viewed lesson, and subscribe to favorites/notes on lesson change
  useEffect(() => {
    setSubmissions(getSubmissionsHistory(lesson.fullPath));
    markLessonViewed(lesson.fullPath);
    const sync = (st: ReturnType<typeof getLearningState>) => {
      setIsFavorite(st.favoriteLessons.includes(lesson.fullPath));
      setNoteDraft(st.notes[`lesson:${lesson.fullPath}`]?.content ?? "");
    };
    return subscribeLearningState(sync);
  }, [lesson.fullPath]);

  // Fullscreen change listener
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFsChange);
    return () => document.removeEventListener("fullscreenchange", handleFsChange);
  }, []);

  // Keyboard navigation shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as HTMLElement)?.isContentEditable
      ) {
        return;
      }

      if (e.key === "[" && lesson.prevLessonPath) {
        e.preventDefault();
        navigate({ to: "/mo-phong/$", params: { _splat: lesson.prevLessonPath } });
      } else if (e.key === "]" && lesson.nextLessonPath) {
        e.preventDefault();
        navigate({ to: "/mo-phong/$", params: { _splat: lesson.nextLessonPath } });
      } else if (e.key === "b" || e.key === "B") {
        e.preventDefault();
        onToggleSidebar?.();
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === "?") {
        e.preventDefault();
        setShowHelpModal((v) => !v);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lesson, navigate, onToggleSidebar]);

  // Message listener for auto-grading bridge from iframe simulation
  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (!e.data || typeof e.data !== "object") return;

      if (
        e.data.type === "TAMGIANG_SUBMISSION_RESULT" ||
        e.data.type === "VATLY_SUBMIT_RESULT" ||
        e.data.type === "EXAM_SUBMISSION_RESULT"
      ) {
        const payload = e.data.payload as SubmissionPayload;
        if (payload) {
          const stored = saveSubmission({
            ...payload,
            lessonPath: payload.lessonPath || lesson.fullPath,
          });
          setSubmissions((prev) => [stored, ...prev.filter((s) => s.id !== stored.id)]);
          setActiveResult(stored);
          // Đã đăng nhập ⇒ lưu thêm vào lịch sử làm bài của tài khoản (khách chỉ lưu trên máy).
          const [minutes, seconds] = String(stored.timeSpent || "0:0")
            .split(":")
            .map(Number);
          const durationSec = (minutes || 0) * 60 + (seconds || 0);
          const finishedAt = stored.submittedAt || stored.savedLocallyAt;
          recordAttempt({
            clientId: stored.id,
            source: "lesson",
            title: stored.title || lesson.name,
            grade: lesson.grade,
            topic: lesson.topic,
            lessonKey: lesson.slugPath.slice(0, 4).join("/"),
            level: stored.mode,
            startedAt: new Date(Date.parse(finishedAt) - durationSec * 1000).toISOString(),
            finishedAt,
            durationSec,
            total: stored.totalQuestions,
            correct: stored.correctCount,
            wrong: stored.wrongCount,
            score: stored.score,
            meta: { lessonPath: stored.lessonPath, p1: stored.p1, p2: stored.p2, p3: stored.p3 },
          });
        }
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [lesson.fullPath]);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch((err) => {
        console.error("Fullscreen error:", err);
      });
    } else {
      document.exitFullscreen?.().catch((err) => {
        console.error("Exit fullscreen error:", err);
      });
    }
  };

  const lessonVisual = getLessonVisual(lesson);
  const lessonTopic = getLessonTopic(lesson);
  const latestAttempt = submissions[0];
  const mappedDomain = mapLessonToDomain(lesson);
  const authoredContent = getLessonContent(lesson.lessonSlug);
  const labBrief = LAB_BRIEFS[mappedDomain];

  return (
    <div
      ref={containerRef}
      className={`relative flex min-h-0 flex-1 flex-col bg-background text-foreground ${
        isFullscreen ? "h-screen w-screen" : "h-full"
      }`}
    >
      {/* Top Mode Switcher Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-3 py-1.5 text-xs">
        <div className="flex items-center gap-1">
          <span className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground whitespace-nowrap shrink-0">
            <Sliders className="size-3" /> Phòng Lab Tương Tác Số
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleFavoriteItem("favoriteLessons", lesson.fullPath)}
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] transition-colors whitespace-nowrap shrink-0 ${
              isFavorite
                ? "bg-amber-500/15 text-amber-700 font-semibold dark:text-amber-300"
                : "text-muted-foreground hover:bg-secondary"
            }`}
            title="Đánh dấu bài học yêu thích"
          >
            <Star className={`size-3 ${isFavorite ? "fill-amber-300" : ""}`} />
            <span>{isFavorite ? "Đã lưu ★" : "Lưu bài"}</span>
          </button>
          <button
            type="button"
            onClick={() => setShowNoteModal(true)}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-primary hover:bg-secondary whitespace-nowrap shrink-0"
            title="Ghi chú cá nhân cho bài học này"
          >
            <StickyNote className="size-3" />
            <span>Ghi chú</span>
          </button>
        </div>
      </div>

      {/* Simulation Viewport */}
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <div className="h-full overflow-y-auto bg-background p-4 sm:p-6">
          {/* Ảnh minh họa đúng nội dung bài học */}
          <div className="mx-auto mb-5 max-w-5xl">
            <div className="grid gap-3 overflow-hidden rounded-2xl border border-border bg-card p-2.5 sm:grid-cols-[15rem_1fr] sm:items-center">
              <SmartImage
                visual={lessonVisual}
                className="aspect-[4/3] w-full rounded-xl"
                sizes="(max-width: 640px) 100vw, 15rem"
              />
              <div className="min-w-0 space-y-1.5 px-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className="rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider"
                    style={{ backgroundColor: lessonTopic.accentSoft, color: lessonTopic.ink }}
                  >
                    {lessonTopic.name}
                  </span>
                  <span className="rounded-full bg-secondary px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                    {lesson.grade}
                  </span>
                </div>
                <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {lessonVisual.caption}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-0.5 text-[11px]">
                  <Link
                    to="/bai-hoc"
                    search={{ topic: lessonTopic.id }}
                    className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                  >
                    Bài khác cùng lĩnh vực
                    <ChevronRight className="size-3" />
                  </Link>
                  <span className="font-mono text-[10px] text-muted-foreground">
                    {lessonVisual.credit}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {!authoredContent && (
            <section className="mb-6 rounded-2xl border border-border bg-card p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-sm font-bold text-foreground sm:text-base">
                  <Target className="size-4 text-primary" /> Mục tiêu & bố trí thí nghiệm
                </h2>
                <span className="rounded-full bg-secondary px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  {lessonTopic.name} · {lesson.grade}
                </span>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                <div className="rounded-xl border border-border bg-secondary/30 p-3.5">
                  <h3 className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-foreground">
                    <Target className="size-3.5 text-primary" /> Mục tiêu
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                    {labBrief.objective}
                  </p>
                </div>
                <div className="rounded-xl border border-border bg-secondary/30 p-3.5">
                  <h3 className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-foreground">
                    <FlaskConical className="size-3.5 text-primary" /> Dụng cụ
                  </h3>
                  <ul className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-muted-foreground">
                    {labBrief.apparatus.map((item) => (
                      <li key={item} className="flex gap-2">
                        <span className="mt-1.5 size-1 shrink-0 rounded-full bg-primary" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl border border-border bg-secondary/30 p-3.5">
                  <h3 className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-foreground">
                    <ClipboardList className="size-3.5 text-primary" /> Cách làm
                  </h3>
                  <ol className="mt-1.5 list-inside list-decimal space-y-1.5 text-xs leading-relaxed text-muted-foreground">
                    {labBrief.setup.map((step) => (
                      <li key={step}>{step}</li>
                    ))}
                  </ol>
                </div>
              </div>
              <p className="mt-4 rounded-xl border border-primary/20 bg-primary/[0.06] px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
                <span className="font-semibold text-foreground">Quan sát &amp; giải thích: </span>
                {labBrief.phenomenon}
              </p>
            </section>
          )}

          {authoredContent ? (
            <div className="space-y-6">
              <LessonContentView content={authoredContent} />
              <div className="mx-auto max-w-3xl border-t border-border pt-5">
                <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-foreground">
                  <Sliders className="size-4 text-primary" /> Phòng thí nghiệm tương tác
                </h2>
                <InteractivePhysicsLab initialDomain={mappedDomain} compact />
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-5xl">
              <InteractivePhysicsLab initialDomain={mappedDomain} compact />
            </div>
          )}
        </div>
      </div>

      {/* Bottom control toolbar */}
      <footer className="flex h-11 shrink-0 items-center justify-between border-t border-border bg-card px-3 text-xs text-muted-foreground shadow-sm">
        {/* Left: Navigation previous / next */}
        <div className="flex items-center gap-1">
          {lesson.prevLessonPath ? (
            <Link
              to="/mo-phong/$"
              params={{ _splat: lesson.prevLessonPath }}
              className="inline-flex h-8 items-center gap-1 rounded-md px-2.5 font-medium text-foreground hover:bg-secondary transition-colors"
              title="Bài trước (Phím [)"
            >
              <ChevronLeft className="size-4" />
              <span className="hidden sm:inline">Bài trước</span>
            </Link>
          ) : (
            <button
              disabled
              className="inline-flex h-8 items-center gap-1 rounded-md px-2.5 font-medium text-muted-foreground/40 cursor-not-allowed"
            >
              <ChevronLeft className="size-4" />
              <span className="hidden sm:inline">Bài trước</span>
            </button>
          )}

          {lesson.nextLessonPath ? (
            <Link
              to="/mo-phong/$"
              params={{ _splat: lesson.nextLessonPath }}
              className="inline-flex h-8 items-center gap-1 rounded-md px-2.5 font-medium text-foreground hover:bg-secondary transition-colors"
              title="Bài sau (Phím ])"
            >
              <span className="hidden sm:inline">Bài sau</span>
              <ChevronRight className="size-4" />
            </Link>
          ) : (
            <button
              disabled
              className="inline-flex h-8 items-center gap-1 rounded-md px-2.5 font-medium text-muted-foreground/40 cursor-not-allowed"
            >
              <span className="hidden sm:inline">Bài sau</span>
              <ChevronRight className="size-4" />
            </button>
          )}

          <span className="hidden md:inline text-[11px] text-muted-foreground pl-2">
            Phím: <kbd className="rounded bg-secondary px-1 py-0.5 text-[10px] font-mono">[</kbd>{" "}
            <kbd className="rounded bg-secondary px-1 py-0.5 text-[10px] font-mono">]</kbd>
          </span>
        </div>

        {/* Center: Submission and Lesson index info */}
        <div className="flex items-center gap-2 text-foreground">
          {latestAttempt ? (
            <button
              type="button"
              onClick={() => setActiveResult(latestAttempt)}
              className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary hover:bg-primary/15 transition-all"
            >
              <Trophy className="size-3 text-primary" />
              <span>Điểm gần nhất: {latestAttempt.score.toFixed(1)}/10</span>
            </button>
          ) : (
            <span className="hidden lg:inline text-[11px] text-muted-foreground">
              Bài #{lesson.index} / 777 · {lesson.grade}
            </span>
          )}
        </div>

        {/* Right: Actions (History, Help, Reload, Fullscreen, Open external) */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setShowHistoryModal(true)}
            className="flex h-8 items-center gap-1.5 rounded-md px-2 text-primary hover:bg-secondary transition-colors"
            title="Xem lịch sử bài làm"
          >
            <History className="size-3.5" />
            <span className="hidden sm:inline text-xs font-medium">Lịch sử</span>
            {submissions.length > 0 && (
              <span className="rounded-full bg-primary px-1.5 py-0.2 text-[10px] font-bold text-primary-foreground">
                {submissions.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowHelpModal(true)}
            className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
            title="Phím tắt & Hướng dẫn (Phím ?)"
            aria-label="Hướng dẫn phím tắt"
          >
            <HelpCircle className="size-3.5" />
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="flex h-8 items-center gap-1.5 rounded-md px-2 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
            title={isFullscreen ? "Thu nhỏ (Phím F)" : "Toàn màn hình (Phím F)"}
          >
            {isFullscreen ? <Minimize2 className="size-3.5" /> : <Maximize2 className="size-3.5" />}
            <span className="hidden sm:inline text-xs">
              {isFullscreen ? "Thu nhỏ" : "Toàn màn hình"}
            </span>
          </button>

        </div>
      </footer>

      {/* Keyboard Shortcuts Help Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#04120e]/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-foreground shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2 text-primary">
                <HelpCircle className="size-5" />
                <h3 className="text-base font-bold text-foreground">Phím tắt phòng Lab</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="text-muted-foreground hover:text-foreground p-1"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between py-1.5 border-b border-border">
                <span className="text-muted-foreground">Chuyển sang bài trước</span>
                <kbd className="rounded bg-secondary px-2 py-0.5 font-mono text-primary">[</kbd>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-border">
                <span className="text-muted-foreground">Chuyển sang bài sau</span>
                <kbd className="rounded bg-secondary px-2 py-0.5 font-mono text-primary">]</kbd>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-border">
                <span className="text-muted-foreground">Đóng/Mở thanh giáo trình</span>
                <kbd className="rounded bg-secondary px-2 py-0.5 font-mono text-primary">B</kbd>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-border">
                <span className="text-muted-foreground">Tải lại mô phỏng hiện tại</span>
                <kbd className="rounded bg-secondary px-2 py-0.5 font-mono text-primary">R</kbd>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-border">
                <span className="text-muted-foreground">Toàn màn hình / Thu nhỏ</span>
                <kbd className="rounded bg-secondary px-2 py-0.5 font-mono text-primary">F</kbd>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-muted-foreground">Hiện bảng phím tắt này</span>
                <kbd className="rounded bg-secondary px-2 py-0.5 font-mono text-primary">?</kbd>
              </div>
            </div>

            <div className="border-t border-border pt-3 text-right">
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="rounded-lg bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
              >
                Đã hiểu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Submission Success & Result Modal */}
      {activeResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#04120e]/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 text-foreground shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-full bg-[#16845A]/20 text-primary">
                  <CheckCircle2 className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-foreground">
                    NỘP BÀI THÀNH CÔNG & ĐÃ CHẤM ĐIỂM
                  </h3>
                  <p className="text-xs text-primary font-mono">
                    Hệ thống Trường THPT Tam Giang đã ghi nhận bài làm
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveResult(null)}
                className="text-foreground/60 hover:text-foreground p-1"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Score Big Display */}
            <div className="rounded-xl border border-[#38A875]/30 bg-gradient-to-br from-[#16845A]/15 to-[#38A875]/10 p-5 text-center space-y-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                KẾT QUẢ ĐẠT ĐƯỢC
              </span>
              <div className="text-4xl font-extrabold text-foreground">
                {activeResult.score.toFixed(1)} <span className="text-xl text-primary">/ 10</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Thang điểm 10 chuẩn THPT · Chế độ:{" "}
                <strong className="text-foreground">
                  {activeResult.mode === "thi" ? "Thi thật có bấm giờ" : "Ôn luyện"}
                </strong>
              </p>
            </div>

            {/* Metrics Breakdown */}
            <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
              <div className="rounded-lg border border-border bg-secondary p-3">
                <span className="text-muted-foreground block text-[11px]">Số câu đúng</span>
                <span className="text-base font-bold text-primary">
                  {activeResult.correctCount}
                </span>
              </div>
              <div className="rounded-lg border border-border bg-secondary p-3">
                <span className="text-muted-foreground block text-[11px]">Tổng số câu</span>
                <span className="text-base font-bold text-foreground">
                  {activeResult.totalQuestions}
                </span>
              </div>
              <div className="rounded-lg border border-border bg-secondary p-3">
                <span className="text-muted-foreground block text-[11px]">Thời gian làm</span>
                <span className="text-base font-bold text-primary font-mono">
                  {activeResult.timeSpent || "00:00"}
                </span>
              </div>
            </div>

            {/* Detailed sections breakdown if present */}
            {(activeResult.p1 || activeResult.p2 || activeResult.p3) && (
              <div className="rounded-lg border border-border bg-secondary/60 p-3 text-xs space-y-1.5">
                <span className="text-[11px] font-semibold text-primary block uppercase">
                  Chi tiết từng phần:
                </span>
                {activeResult.p1 && (
                  <div className="flex justify-between text-muted-foreground">
                    <span>Phần I: Trắc nghiệm</span>
                    <span className="font-mono">
                      {activeResult.p1.correct} / {activeResult.p1.total} câu
                    </span>
                  </div>
                )}
                {activeResult.p2 && (
                  <div className="flex justify-between text-muted-foreground">
                    <span>Phần II: Đúng / Sai</span>
                    <span className="font-mono">
                      {activeResult.p2.correct} / {activeResult.p2.total} ý
                    </span>
                  </div>
                )}
                {activeResult.p3 && (
                  <div className="flex justify-between text-muted-foreground">
                    <span>Phần III: Trả lời ngắn</span>
                    <span className="font-mono">
                      {activeResult.p3.correct} / {activeResult.p3.total} câu
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center justify-between border-t border-border pt-4 text-xs">
              <span className="text-muted-foreground text-[11px]">
                Mã bài nộp: <span className="font-mono">{activeResult.id}</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveResult(null)}
                  className="rounded-lg border border-border bg-secondary px-4 py-2 font-medium text-foreground hover:bg-secondary transition-colors"
                >
                  Đóng & Xem đáp án
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Submissions History Dialog */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#04120e]/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl border border-border bg-card p-6 text-foreground shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <History className="size-5 text-primary" />
                <h3 className="text-base font-bold text-foreground">
                  Lịch sử làm bài: {lesson.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowHistoryModal(false)}
                className="text-muted-foreground hover:text-foreground p-1"
              >
                <X className="size-5" />
              </button>
            </div>

            {submissions.length === 0 ? (
              <div className="rounded-xl border border-border bg-secondary/50 p-8 text-center space-y-2">
                <FileCheck className="mx-auto size-8 text-primary/40" />
                <p className="text-sm font-semibold text-foreground">
                  Chưa có bài nộp nào cho bài học này
                </p>
                <p className="text-xs text-muted-foreground">
                  Hãy hoàn thành các câu hỏi trong mô phỏng bài tập và nhấn &ldquo;Nộp bài&rdquo; để
                  lưu kết quả.
                </p>
              </div>
            ) : (
              <div className="max-h-72 overflow-y-auto space-y-2.5 pr-1">
                {submissions.map((sub, idx) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between rounded-xl border border-border bg-secondary p-3.5 transition-colors hover:border-[#38A875]/40"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-primary">
                          Lần #{submissions.length - idx}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {new Date(sub.submittedAt).toLocaleTimeString("vi-VN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}{" "}
                          ·{" "}
                          {new Date(sub.submittedAt).toLocaleDateString("vi-VN", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Đúng {sub.correctCount} / {sub.totalQuestions} câu · Thời gian làm:{" "}
                        {sub.timeSpent}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="rounded-lg border border-[#38A875]/30 bg-[#16845A]/20 px-2.5 py-1 text-sm font-extrabold text-primary">
                        {sub.score.toFixed(1)}/10
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setShowHistoryModal(false);
                          setActiveResult(sub);
                        }}
                        className="text-xs text-primary hover:underline"
                      >
                        Chi tiết
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
              <span className="text-muted-foreground text-[11px]">
                Tổng cộng {submissions.length} lần nộp bài được lưu
              </span>
              <button
                type="button"
                onClick={() => {
                  if (confirm("Xóa toàn bộ lịch sử làm bài trong trình duyệt này?")) {
                    clearSubmissionsHistory();
                    setSubmissions([]);
                  }
                }}
                className="text-xs text-red-400 hover:text-red-300 hover:underline flex items-center gap-1"
              >
                <Trash2 className="size-3" />
                Xóa lịch sử bài học này
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Personal Lesson Note Modal */}
      {showNoteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#04120e]/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-foreground shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <StickyNote className="size-4 text-primary" />
                <h3 className="text-sm font-bold text-foreground">Ghi chú bài học</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowNoteModal(false)}
                className="text-muted-foreground hover:text-foreground p-1"
              >
                <X className="size-4" />
              </button>
            </div>
            <p className="text-xs text-muted-foreground">{lesson.name}</p>
            <textarea
              rows={5}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Ghi lại hiện tượng quan sát được, công thức hoặc lỗi hay gặp..."
              className="w-full rounded-xl border border-border bg-secondary p-3 text-xs text-foreground outline-none focus:border-[#38A875]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNoteModal(false)}
                className="rounded-lg border border-border px-3 py-1.5 text-xs text-foreground/80 hover:bg-secondary"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={() => {
                  saveStudyNote(`lesson:${lesson.fullPath}`, lesson.name, noteDraft);
                  setShowNoteModal(false);
                }}
                className="rounded-lg bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Lưu ghi chú
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
