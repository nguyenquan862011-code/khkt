import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { Footer } from "@/components/footer";
import { curriculum } from "@/data/curriculum";
import { PHYSICS_TOPICS, countLessonsByTopic, getLessonTopic } from "@/data/topics";
import {
  getDefaultLearningState,
  getLearningState,
  resetLearningProgress,
  subscribeLearningState,
  type LearningState,
} from "@/lib/learning-store";
import { getSubmissionsHistory, type StoredSubmission } from "@/lib/submission-service";
import {
  Award,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  Lock,
  NotebookPen,
  Star,
  Target,
  Trophy,
  Trash2,
  TrendingUp,
  UserRound,
} from "lucide-react";

export const Route = createFileRoute("/thanh-tich")({
  head: () => ({
    meta: [
      { title: "Thành tích & tiến độ học tập | Trường THPT Tam Giang" },
      {
        name: "description",
        content:
          "Theo dõi số bài đã xem, phòng Lab đã hoàn thành, điểm luyện tập và huy hiệu thực nghiệm — tất cả tính từ dữ liệu học tập thật trên trình duyệt của bạn.",
      },
      { property: "og:title", content: "Thành tích & tiến độ học tập | THPT Tam Giang" },
      {
        property: "og:description",
        content: "Huy hiệu, tiến độ theo lĩnh vực và lịch sử bài làm của bạn.",
      },
    ],
  }),
  component: AchievementsPage,
});

interface Badge {
  id: string;
  title: string;
  description: string;
  target: number;
  value: number;
  unit: string;
  icon: typeof Award;
}

function AchievementsPage() {
  const [state, setState] = useState<LearningState>(() => getDefaultLearningState());
  const [submissions, setSubmissions] = useState<StoredSubmission[]>([]);

  useEffect(() => {
    setSubmissions(getSubmissionsHistory());
    return subscribeLearningState(setState);
  }, []);

  const lessons = useMemo(() => Object.values(curriculum.lessons), []);
  const topicCounts = useMemo(() => countLessonsByTopic(lessons), [lessons]);

  const viewedByTopic = useMemo(() => {
    const counts = {
      "co-hoc": 0,
      "nhiet-hoc": 0,
      "dien-hoc": 0,
      "quang-hoc": 0,
      song: 0,
      "hien-dai": 0,
    };
    for (const path of state.viewedLessons) {
      const lesson = curriculum.lessons[path];
      if (!lesson) continue;
      counts[getLessonTopic(lesson).id] += 1;
    }
    return counts;
  }, [state.viewedLessons]);

  const totalQuestions = submissions.reduce((sum, item) => sum + item.totalQuestions, 0);
  const correctQuestions = submissions.reduce((sum, item) => sum + item.correctCount, 0);
  const averageScore =
    submissions.length > 0
      ? submissions.reduce((sum, item) => sum + item.score, 0) / submissions.length
      : 0;

  const badges: Badge[] = [
    {
      id: "first-lesson",
      title: "Người quan sát",
      description: "Mở bài học đầu tiên và đọc phần lý thuyết.",
      target: 1,
      value: state.viewedLessons.length,
      unit: "bài",
      icon: BookOpen,
    },
    {
      id: "first-lab",
      title: "Nhà thực nghiệm",
      description: "Hoàn thành một lĩnh vực trong phòng Lab tương tác.",
      target: 1,
      value: state.completedLabs.length,
      unit: "lab",
      icon: FlaskConical,
    },
    {
      id: "first-submission",
      title: "Người đo đạc",
      description: "Nộp một bài luyện tập và nhận điểm chấm tự động.",
      target: 1,
      value: submissions.length,
      unit: "bài nộp",
      icon: Target,
    },
    {
      id: "note-taker",
      title: "Sổ tay khoa học",
      description: "Ghi lại ít nhất một quan sát hoặc công thức.",
      target: 1,
      value: Object.keys(state.notes).length,
      unit: "ghi chú",
      icon: NotebookPen,
    },
    {
      id: "explorer-25",
      title: "Nhà khám phá",
      description: "Xem 25 bài học trong thư viện.",
      target: 25,
      value: state.viewedLessons.length,
      unit: "bài",
      icon: TrendingUp,
    },
    {
      id: "explorer-100",
      title: "Chuyên gia thực nghiệm",
      description: "Xem 100 bài học thuộc nhiều lĩnh vực.",
      target: 100,
      value: state.viewedLessons.length,
      unit: "bài",
      icon: Trophy,
    },
  ];

  const earnedCount = badges.filter((badge) => badge.value >= badge.target).length;
  const favoriteLessons = state.favoriteLessons
    .map((path) => curriculum.lessons[path])
    .filter((lesson): lesson is NonNullable<typeof lesson> => Boolean(lesson))
    .slice(0, 6);
  const notes = Object.values(state.notes).slice(0, 6);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader currentPath="/thanh-tich" />

      <main className="flex-1">
        <section className="relative overflow-hidden deep-panel text-white">
          <div className="absolute inset-0 lab-grid lab-grid-fade opacity-25" aria-hidden="true" />
          <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="space-y-3 lg:col-span-7">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#7ee0c0]/30 bg-white/5 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#c9f17c]">
                  <Trophy className="size-3.5" />
                  Hồ sơ thực nghiệm của bạn
                </span>
                <h1 className="display-title text-3xl font-extrabold sm:text-4xl">
                  Thành tích được tính từ dữ liệu thật
                </h1>
                <p className="max-w-2xl text-sm leading-relaxed text-[#c8ded5]">
                  Không có điểm số hay huy hiệu trang trí. Mọi con số dưới đây lấy từ tiến độ học
                  tập và lịch sử bài nộp đang lưu trên trình duyệt này.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Link
                    to="/mo-phong"
                    className="inline-flex items-center gap-2 rounded-full bg-[#c9f17c] px-4 py-2.5 text-xs font-bold text-[#07211b] hover:bg-[#d7f79b]"
                  >
                    <FlaskConical className="size-3.5" />
                    Tiếp tục thực hành
                  </Link>
                  <Link
                    to="/tai-khoan"
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
                  >
                    <UserRound className="size-3.5" />
                    Đồng bộ với tài khoản
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 lg:col-span-5">
                {[
                  { label: "Bài đã xem", value: state.viewedLessons.length, suffix: `/ ${curriculum.total}` },
                  { label: "Lĩnh vực Lab", value: state.completedLabs.length, suffix: "/ 5" },
                  { label: "Bài đã nộp", value: submissions.length, suffix: "" },
                  {
                    label: "Điểm trung bình",
                    value: submissions.length ? averageScore.toFixed(1) : "—",
                    suffix: submissions.length ? "/ 10" : "",
                  },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl border border-white/15 bg-white/5 p-4 backdrop-blur"
                  >
                    <p className="font-mono text-2xl font-bold text-[#c9f17c]">
                      {metric.value}
                      <span className="ml-1 text-xs font-normal text-[#a3c2b7]">{metric.suffix}</span>
                    </p>
                    <p className="mt-1 text-[11px] uppercase tracking-wider text-[#a3c2b7]">
                      {metric.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-border bg-background px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="eyebrow">Huy hiệu thực nghiệm</span>
                <h2 className="display-title mt-1 text-2xl font-bold">
                  Đã đạt {earnedCount}/{badges.length} huy hiệu
                </h2>
              </div>
              <p className="text-xs text-muted-foreground">
                {correctQuestions}/{totalQuestions} câu đúng trong {submissions.length} bài đã nộp
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {badges.map((badge) => {
                const Icon = badge.icon;
                const earned = badge.value >= badge.target;
                const percent = Math.min(100, Math.round((badge.value / badge.target) * 100));
                return (
                  <div
                    key={badge.id}
                    className={`surface-card rounded-2xl p-4 ${earned ? "" : "opacity-90"}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span
                        className={`flex size-10 items-center justify-center rounded-xl ${
                          earned ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"
                        }`}
                      >
                        {earned ? <Icon className="size-5" /> : <Lock className="size-4" />}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          earned
                            ? "bg-primary/10 text-primary"
                            : "bg-secondary text-muted-foreground"
                        }`}
                      >
                        {earned ? "Đã đạt" : `${badge.value}/${badge.target}`}
                      </span>
                    </div>
                    <h3 className="mt-3 text-sm font-bold">{badge.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {badge.description}
                    </p>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
                      <div
                        className="h-full rounded-full bg-primary transition-[width]"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="border-b border-border bg-secondary/30 px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <div>
                <span className="eyebrow">Tiến độ theo lĩnh vực</span>
                <h2 className="display-title mt-1 text-xl font-bold">Bạn đã chạm tới đâu?</h2>
              </div>
              <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
                {PHYSICS_TOPICS.map((topic) => {
                  const total = topicCounts[topic.id];
                  const viewed = viewedByTopic[topic.id];
                  const percent = total > 0 ? Math.min(100, Math.round((viewed / total) * 100)) : 0;
                  return (
                    <div key={topic.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        {total > 0 ? (
                          <Link
                            to="/bai-hoc"
                            search={{ topic: topic.id }}
                            className="font-semibold hover:underline"
                            style={{ color: topic.accent }}
                          >
                            {topic.name}
                          </Link>
                        ) : (
                          <span className="font-semibold" style={{ color: topic.accent }}>
                            {topic.name}
                          </span>
                        )}
                        <span className="font-mono text-muted-foreground">
                          {total > 0 ? `${viewed}/${total} bài` : "Đang cập nhật"}
                        </span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${percent}%`, backgroundColor: topic.accent }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div>
                <span className="eyebrow">Bài đã lưu</span>
                <h2 className="display-title mt-1 text-xl font-bold">Yêu thích & ghi chú</h2>
              </div>
              <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
                {favoriteLessons.length === 0 && notes.length === 0 ? (
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    Chưa có mục nào. Trong mỗi bài học, dùng nút <b>Lưu bài</b> hoặc{" "}
                    <b>Ghi chú</b> để lưu lại quan sát của bạn.
                  </p>
                ) : (
                  <>
                    {favoriteLessons.map((lesson) => (
                      <Link
                        key={lesson.fullPath}
                        to="/mo-phong/$"
                        params={{ _splat: lesson.fullPath }}
                        className="flex items-start gap-2 rounded-xl border border-border px-3 py-2 text-xs hover:border-primary/40"
                      >
                        <Star className="mt-0.5 size-3.5 shrink-0 fill-amber-400 text-amber-400" />
                        <span className="min-w-0">
                          <span className="block truncate font-semibold">{lesson.name}</span>
                          <span className="text-[10px] text-muted-foreground">{lesson.topic}</span>
                        </span>
                      </Link>
                    ))}
                    {notes.map((note) => (
                      <div key={note.id} className="rounded-xl border border-border px-3 py-2">
                        <p className="line-clamp-1 text-xs font-semibold">{note.title}</p>
                        <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-muted-foreground">
                          {note.content}
                        </p>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-background px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <span className="eyebrow">Lịch sử bài làm</span>
                <h2 className="display-title mt-1 text-2xl font-bold">Các lần nộp gần đây</h2>
              </div>
              <Link to="/luyen-tap" className="text-xs font-semibold text-primary hover:underline">
                Luyện tập thêm →
              </Link>
            </div>

            {submissions.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
                <CheckCircle2 className="mx-auto size-8 text-muted-foreground/50" />
                <h3 className="mt-3 text-sm font-semibold">Chưa có bài nộp nào</h3>
                <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
                  Điểm số xuất hiện ở đây sau khi bạn nộp bài trong phần Luyện tập hoặc trong mô
                  phỏng có chấm điểm.
                </p>
                <Link
                  to="/luyen-tap"
                  className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
                >
                  <Target className="size-3.5" />
                  Bắt đầu luyện tập
                </Link>
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-border bg-card">
                <div className="hidden grid-cols-12 gap-3 border-b border-border bg-secondary/50 px-4 py-2.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground sm:grid">
                  <span className="col-span-6">Bài làm</span>
                  <span className="col-span-2">Đúng</span>
                  <span className="col-span-2">Thời gian</span>
                  <span className="col-span-2 text-right">Điểm</span>
                </div>
                <div className="divide-y divide-border">
                  {submissions.slice(0, 8).map((submission) => (
                    <Link
                      key={submission.id}
                      to="/mo-phong/$"
                      params={{ _splat: submission.lessonPath }}
                      className="grid grid-cols-1 gap-1.5 px-4 py-3 text-xs transition-colors hover:bg-secondary/40 sm:grid-cols-12 sm:items-center sm:gap-3"
                    >
                      <span className="sm:col-span-6">
                        <span className="block truncate font-semibold">{submission.title}</span>
                        <span className="text-[10px] text-muted-foreground">
                          {new Date(submission.submittedAt).toLocaleDateString("vi-VN")} ·{" "}
                          {submission.mode === "thi" ? "Thi có bấm giờ" : "Ôn luyện"}
                        </span>
                      </span>
                      <span className="font-mono text-muted-foreground sm:col-span-2">
                        {submission.correctCount}/{submission.totalQuestions}
                      </span>
                      <span className="font-mono text-muted-foreground sm:col-span-2">
                        {submission.timeSpent || "—"}
                      </span>
                      <span className="font-mono text-sm font-bold text-primary sm:col-span-2 sm:text-right">
                        {submission.score.toFixed(1)}/10
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-secondary/40 px-4 py-3 text-xs text-muted-foreground">
              <p>
                Dữ liệu đang lưu trên trình duyệt này. Đăng nhập để đồng bộ lịch sử giữa các thiết bị.
              </p>
              <button
                type="button"
                onClick={() => {
                  if (confirm("Xóa toàn bộ tiến độ học tập lưu trên trình duyệt này?")) {
                    resetLearningProgress();
                    setState(getLearningState());
                  }
                }}
                className="inline-flex items-center gap-1.5 text-destructive hover:underline"
              >
                <Trash2 className="size-3.5" />
                Xóa tiến độ trên máy này
              </button>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
