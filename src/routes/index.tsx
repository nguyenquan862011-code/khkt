import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { Footer } from "@/components/footer";
import { SmartImage } from "@/components/smart-image";
import { LessonCard } from "@/components/lesson-card";
import { ExperimentPhoto } from "@/components/experiment-photo";
import { InteractivePhysicsLab } from "@/components/interactive-physics-lab";
import { curriculum, type LessonMeta } from "@/data/curriculum";
import { ALL_CLASSIC_EXPERIMENTS } from "@/data/classic-experiments";
import { FORMULA_DATABASE } from "@/data/formulas";
import { getExperimentPhoto } from "@/data/experiment-photos";
import { PHYSICS_TOPICS, countLessonsByTopic, type TopicId } from "@/data/topics";
import { getLessonTopic } from "@/data/topics";
import { fromTopic, getFeaturedPhotoVisuals } from "@/data/visuals";
import { getSubmissionsHistory, type StoredSubmission } from "@/lib/submission-service";
import {
  getDefaultLearningState,
  subscribeLearningState,
  type LearningState,
} from "@/lib/learning-store";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Compass,
  FlaskConical,
  GraduationCap,
  ListChecks,
  Microscope,
  Play,
  Ruler,
  Sparkles,
  Target,
  Trophy,
  Waves,
  Award,
  Users,
  CheckCircle2,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TAMGIANG PHYSICS — Phòng thí nghiệm Vật lý số | Trường THPT Tam Giang" },
      {
        name: "description",
        content:
          "Phòng thí nghiệm Vật lý số Trường THPT Tam Giang: 777 bài học, 42 thí nghiệm kinh điển, ảnh thực nghiệm và mô phỏng tương tác cho học sinh THPT.",
      },
      { property: "og:title", content: "TAMGIANG PHYSICS — Phòng thí nghiệm Vật lý số" },
      {
        property: "og:description",
        content:
          "Quan sát dụng cụ thật, đo đạc thông số và kiểm chứng định luật Vật lý trong phòng Lab số của Trường THPT Tam Giang.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: "/images/site/hero-lab.jpg" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

interface FeaturedExperiment {
  id: string;
  title: string;
  domain: string;
  grade: string;
  description: string;
  splat: string | null;
  photoId: string;
}

const FEATURED_EXPERIMENTS: FeaturedExperiment[] = [
  {
    id: "circular-motion",
    photoId: "circular-motion",
    title: "Chuyển động tròn đều & gia tốc hướng tâm",
    domain: "Cơ học",
    grade: "Lớp 10",
    description:
      "Quan sát vectơ vận tốc tiếp tuyến và gia tốc luôn hướng vào tâm khi thay đổi bán kính, tốc độ góc.",
    splat:
      "lop-10/co-hoc-phan-1/chu-de-2-mo-ta-chuyen-dong/bai-1-do-dich-chuyen-quang-duong-di-duoc/1-ly-thuyet-do-dich-chuyen-quang-duong-di-duoc",
  },
  {
    id: "water-interference",
    photoId: "water-interference",
    title: "Giao thoa sóng nước hai nguồn kết hợp",
    domain: "Sóng",
    grade: "Lớp 11",
    description:
      "Điều chỉnh bước sóng, tần số và khoảng cách hai nguồn để dựng lại các dãy cực đại hypebol.",
    splat: "lop-11/song/chu-de-3-giao-thoa-song/bai-1-giao-thoa-song-co/1-ly-thuyet-giao-thoa-song-co",
  },
  {
    id: "newton",
    photoId: "newton",
    title: "Ba định luật Newton trên đệm khí",
    domain: "Động lực học",
    grade: "Lớp 10",
    description:
      "Thay đổi lực kéo và khối lượng xe trượt để kiểm chứng quan hệ a = F/m với ma sát gần như triệt tiêu.",
    splat:
      "lop-10/co-hoc-phan-1/chu-de-3-luc-va-chuyen-dong/bai-2-ba-dinh-luat-newton/1-ly-thuyet-ba-dinh-luat-newton",
  },
  {
    id: "optics",
    photoId: "quang-hoc",
    title: "Tán sắc ánh sáng qua lăng kính",
    domain: "Quang học",
    grade: "Lớp 12",
    description:
      "Theo dõi chùm sáng trắng bị tách thành dải màu và đo góc lệch theo chiết suất của từng màu.",
    splat: null,
  },
  {
    id: "gas",
    photoId: "nhiet-hoc",
    title: "Khí lý tưởng & định luật Boyle",
    domain: "Nhiệt học",
    grade: "Lớp 12",
    description:
      "Nén khí trong xy-lanh đẳng nhiệt, ghi lại cặp giá trị (p, V) và kiểm tra tích p·V không đổi.",
    splat:
      "lop-12/chat-khi/chu-de-1-chat-khi/bai-1-thuyet-dong-hoc-phan-tu-khi-ly-tuong/1-ly-thuyet-thuyet-dong-hoc-phan-tu-khi-ly-tuong",
  },
  {
    id: "lorentz",
    photoId: "lorentz",
    title: "Proton trong điện trường & từ trường",
    domain: "Điện học",
    grade: "Lớp 12",
    description:
      "Bật tắt điện trường, từ trường để thấy quỹ đạo hạt mang điện bị uốn cong bởi lực Lorentz.",
    splat: "lop-12/tu-truong/chu-de-1-tu-truong/bai-2-luc-tu/2-vd9-proton-trong-dien-truong-va-tu-truong",
  },
];

const LEARNING_STEPS = [
  {
    step: "01",
    title: "Quan sát dụng cụ thật",
    description:
      "Bắt đầu từ ảnh chụp thiết bị và cách bố trí thí nghiệm — không phải hình vẽ trang trí.",
    photoId: "ce02-galilei-mat-nghieng",
    icon: Microscope,
  },
  {
    step: "02",
    title: "Đặt câu hỏi & dự đoán",
    description:
      "Nêu giả thuyết trước khi chạm vào thanh trượt, để mỗi lần thay đổi thông số là một phép kiểm chứng.",
    photoId: "ce05-dinh-luat-hooke",
    icon: Target,
  },
  {
    step: "03",
    title: "Đo đạc trong mô phỏng",
    description:
      "Ghi bảng số liệu, dựng đồ thị và so sánh kết quả với dự đoán ban đầu của mình.",
    photoId: "ce16-dinh-luat-ohm",
    icon: Ruler,
  },
  {
    step: "04",
    title: "Giải thích & vận dụng",
    description:
      "Rút ra kết luận, chỉ ra sai số và giải bài tập vận dụng ngay trên nền tảng.",
    photoId: "ce26-rutherford-tan-xa-hat-alpha",
    icon: GraduationCap,
  },
];

const GRADE_OPTIONS = ["Lớp 10", "Lớp 11", "Lớp 12"] as const;

function HomePage() {
  const [selectedGrade, setSelectedGrade] = useState<(typeof GRADE_OPTIONS)[number]>("Lớp 10");
  const [learningState, setLearningState] = useState<LearningState>(() => getDefaultLearningState());
  const [recentSubmissions, setRecentSubmissions] = useState<StoredSubmission[]>([]);

  useEffect(() => {
    setRecentSubmissions(getSubmissionsHistory().slice(0, 3));
    return subscribeLearningState(setLearningState);
  }, []);

  const lessons = useMemo(() => Object.values(curriculum.lessons), []);
  const topicCounts = useMemo(() => countLessonsByTopic(lessons), [lessons]);
  const classicByTopic = useMemo(() => {
    const counts: Record<TopicId, number> = {
      "co-hoc": 0,
      "nhiet-hoc": 0,
      "dien-hoc": 0,
      "quang-hoc": 0,
      song: 0,
      "hien-dai": 0,
    };
    for (const experiment of ALL_CLASSIC_EXPERIMENTS) {
      if (experiment.category === "co-hoc") counts["co-hoc"] += 1;
      else if (experiment.category === "song-dao-dong") counts.song += 1;
      else if (experiment.category === "dien-hoc" || experiment.category === "tu-truong")
        counts["dien-hoc"] += 1;
      else {
        const hay = experiment.title.toLowerCase();
        if (
          hay.includes("quang điện") ||
          hay.includes("hạt nhân") ||
          hay.includes("phóng xạ") ||
          hay.includes("rutherford") ||
          hay.includes("compton") ||
          hay.includes("bohr") ||
          hay.includes("hydro") ||
          hay.includes("photon")
        ) {
          counts["hien-dai"] += 1;
        } else {
          counts["quang-hoc"] += 1;
        }
      }
    }
    return counts;
  }, []);

  const gradeLessons = useMemo(() => {
    const gradeList = lessons.filter((lesson) => lesson.grade === selectedGrade);
    const priority: Record<string, number> = {
      theory: 0,
      practice: 1,
      example: 2,
      exercise: 3,
      other: 4,
    };
    return [...gradeList]
      .sort((a, b) => {
        const kindDiff = (priority[a.kind] ?? 9) - (priority[b.kind] ?? 9);
        if (kindDiff !== 0) return kindDiff;
        return a.index - b.index;
      })
      .slice(0, 4);
  }, [lessons, selectedGrade]);

  const heroVisual = useMemo(
    () => ({
      src: "/images/site/hero-lab.jpg",
      webp: "/images/site/hero-lab.webp",
      avif: "/images/site/hero-lab.avif",
      alt: "Bàn thí nghiệm Vật lý với lăng kính tán sắc, bể gợn sóng, con lắc và đồng hồ vạn năng",
      caption:
        "Băng quang học, lăng kính tán sắc, bể gợn sóng và đồng hồ đo — ảnh dựng cho phòng Lab Tam Giang.",
      credit: "Ảnh minh họa phòng thí nghiệm số Tam Giang",
      isPhoto: false,
    }),
    [],
  );

  const archivePhotos = useMemo(
    () =>
      getFeaturedPhotoVisuals([
        "ce24-newton-tan-sac-lang-kinh",
        "water-interference",
        "ce01-galilei-roi-tu-do",
        "ce26-rutherford-tan-xa-hat-alpha",
      ]),
    [],
  );

  const savedNotes = Object.keys(learningState.notes).length;
  const hasProgress =
    learningState.viewedLessons.length > 0 ||
    learningState.completedLabs.length > 0 ||
    recentSubmissions.length > 0 ||
    savedNotes > 0;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader currentPath="/" />

      <main className="flex-1">
        {/* ——— HERO ——— */}
        <section aria-labelledby="hero-title" className="relative overflow-hidden deep-panel text-white">
          <div className="absolute inset-0 lab-grid lab-grid-fade opacity-30" aria-hidden="true" />
          <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:px-8">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="space-y-6 lg:col-span-6">
                <p className="inline-flex items-center gap-2 rounded-full border border-[#7ee0c0]/30 bg-white/5 px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#c9f17c] backdrop-blur">
                  <Sparkles className="size-3.5" />
                  Phòng thí nghiệm Vật lý số · THPT Tam Giang
                </p>

                <h1
                  id="hero-title"
                  className="display-title text-4xl font-extrabold leading-[1.05] sm:text-5xl xl:text-[3.6rem]"
                >
                  Quan sát. Đo đạc.
                  <br />
                  <span className="bg-gradient-to-r from-[#c9f17c] via-[#7ee0c0] to-[#7fd8c0] bg-clip-text text-transparent">
                    Hiểu bản chất.
                  </span>
                </h1>

                <p className="max-w-xl text-sm leading-relaxed text-[#d3e8df] sm:text-base">
                  Mỗi bài học bắt đầu bằng một dụng cụ thật, một hiện tượng quan sát được và một câu
                  hỏi để bạn tự trả lời. Thay đổi thông số trong mô phỏng, ghi lại số liệu, rồi so
                  sánh với dự đoán của chính mình.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to="/mo-phong"
                    className="inline-flex items-center gap-2 rounded-full bg-[#c9f17c] px-5 py-3 text-sm font-bold text-[#07211b] shadow-lg shadow-[#c9f17c]/20 transition-all hover:bg-[#d7f79b] active:scale-[0.99]"
                  >
                    <FlaskConical className="size-4" />
                    Vào phòng thí nghiệm
                    <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    to="/bai-hoc"
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/10"
                  >
                    <BookOpen className="size-4" />
                    Khám phá bài học
                  </Link>
                </div>

                <dl className="grid max-w-xl grid-cols-3 gap-4 border-t border-white/15 pt-5">
                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-[#a3c2b7]">Bài học</dt>
                    <dd className="font-mono text-2xl font-bold text-[#c9f17c]">{curriculum.total}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-[#a3c2b7]">
                      Thí nghiệm kinh điển
                    </dt>
                    <dd className="font-mono text-2xl font-bold text-[#7ee0c0]">
                      {ALL_CLASSIC_EXPERIMENTS.length}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] uppercase tracking-wider text-[#a3c2b7]">
                      Lĩnh vực
                    </dt>
                    <dd className="font-mono text-2xl font-bold text-white">
                      {PHYSICS_TOPICS.length}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="lg:col-span-6">
                <div className="relative">
                  <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-[#7ee0c0]/25 to-transparent blur-xl" aria-hidden="true" />
                  <div className="relative overflow-hidden rounded-[1.75rem] border border-white/15 shadow-2xl">
                    <SmartImage
                      visual={heroVisual}
                      eager
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="aspect-[4/3] w-full"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04120e]/85 via-transparent to-transparent" aria-hidden="true" />
                    <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-center gap-2">
                      {["Lăng kính tán sắc", "Bể gợn sóng", "Đồng hồ vạn năng"].map((label) => (
                        <span
                          key={label}
                          className="rounded-full bg-white/12 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-white backdrop-blur-sm"
                        >
                          {label}
                        </span>
                      ))}
                    </div>
                    <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#04120e]/70 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#c9f17c] backdrop-blur">
                      <span className="size-1.5 animate-pulse rounded-full bg-[#c9f17c]" />
                      Ảnh minh họa phòng Lab
                    </span>
                  </div>

                  <div className="absolute -bottom-6 -left-3 hidden w-56 rounded-2xl border border-white/15 bg-[#07211b]/95 p-3.5 shadow-xl backdrop-blur sm:block">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#7ee0c0]">
                      Đang mở · không cần đăng nhập
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-[#d3e8df]">
                      Toàn bộ mô phỏng, bài học và kho tài liệu mở tự do cho học sinh.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick access strip */}
            <div className="mt-14 grid grid-cols-2 gap-2.5 border-t border-white/10 pt-6 sm:grid-cols-4 sm:gap-3">
              {[
                { to: "/mo-phong" as const, label: "Phòng Lab 5 lĩnh vực", icon: Compass },
                { to: "/bai-hoc" as const, label: "Thư viện 777 bài học", icon: BookOpen },
                { to: "/luyen-tap" as const, label: "Luyện tập & chấm điểm", icon: ListChecks },
                { to: "/thanh-tich" as const, label: "Thành tích của tôi", icon: Trophy },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="group flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-3 text-xs font-medium text-[#eaf7f1] transition-colors hover:border-[#7ee0c0]/40 hover:bg-white/10"
                  >
                    <Icon className="size-4 shrink-0 text-[#7ee0c0]" />
                    <span className="min-w-0 flex-1">{item.label}</span>
                    <ArrowUpRight className="size-3.5 shrink-0 text-white/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* ——— TOPICS ——— */}
        <section className="border-b border-border bg-background px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl space-y-2">
                <span className="eyebrow">Sáu lĩnh vực · một phòng thí nghiệm</span>
                <h2 className="display-title text-2xl font-bold sm:text-3xl">
                  Chọn thế giới Vật lý bạn muốn khám phá
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Mỗi lĩnh vực có bộ dụng cụ, ảnh thực nghiệm và mô phỏng riêng. Số bài học và thí
                  nghiệm bên dưới được đếm trực tiếp từ dữ liệu của nền tảng.
                </p>
              </div>
              <Link
                to="/bai-hoc"
                className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
              >
                Xem toàn bộ thư viện
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {PHYSICS_TOPICS.map((topic) => {
                const visual = fromTopic(topic);
                return (
                  <article
                    key={topic.id}
                    className="group surface-card overflow-hidden rounded-2xl"
                  >
                    <Link
                      to="/bai-hoc"
                      search={{ topic: topic.id }}
                      className="block"
                      aria-label={`Xem bài học ${topic.name}`}
                    >
                      <div className="relative">
                        <SmartImage
                          visual={visual}
                          className="aspect-[16/10] w-full"
                          imageClassName="transition-transform duration-500 group-hover:scale-[1.04]"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        />
                        <div className="pointer-events-none absolute inset-0 photo-scrim" aria-hidden="true" />
                        <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-2">
                          <div>
                            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/70">
                              {topic.english}
                            </p>
                            <h3 className="text-lg font-bold text-white">{topic.name}</h3>
                          </div>
                          <span
                            className="rounded-full px-2.5 py-1 font-mono text-[10px] font-semibold"
                            style={{ backgroundColor: topic.accentSoft, color: topic.ink }}
                          >
                            {topic.grades.join(" · ")}
                          </span>
                        </div>
                      </div>
                    </Link>

                    <div className="space-y-3 p-4">
                      <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {topic.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="rounded-md bg-secondary px-2 py-1 font-mono text-foreground">
                          {topicCounts[topic.id] > 0
                            ? `${topicCounts[topic.id]} bài học`
                            : "Bài học đang cập nhật"}
                        </span>
                        <span className="rounded-md bg-secondary px-2 py-1 font-mono text-foreground">
                          {classicByTopic[topic.id] > 0
                            ? `${classicByTopic[topic.id]} thí nghiệm`
                            : "Thí nghiệm đang cập nhật"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between border-t border-border/70 pt-2.5">
                        {classicByTopic[topic.id] > 0 ? (
                          <Link
                            to="/thi-nghiem-kinh-dien"
                            className="text-[11px] font-medium text-muted-foreground hover:text-primary"
                          >
                            Xem thí nghiệm
                          </Link>
                        ) : (
                          <span className="text-[11px] text-muted-foreground">Chưa có thí nghiệm</span>
                        )}
                        {topicCounts[topic.id] > 0 ? (
                          <Link
                            to="/bai-hoc"
                            search={{ topic: topic.id }}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary"
                            style={{ color: topic.accent }}
                          >
                            Vào bài học
                            <ArrowRight className="size-3" />
                          </Link>
                        ) : (
                          <span className="text-[11px] text-muted-foreground">Thư viện đang bổ sung</span>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ——— FEATURED EXPERIMENTS ——— */}
        <section className="border-b border-border bg-secondary/40 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl space-y-2">
                <span className="eyebrow">Ảnh thực nghiệm · mô phỏng tương ứng</span>
                <h2 className="display-title text-2xl font-bold sm:text-3xl">
                  Bàn thí nghiệm nổi bật
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Mỗi thẻ gồm ảnh dụng cụ thật, mục tiêu đo và liên kết tới mô phỏng để bạn tự thay
                  đổi thông số.
                </p>
              </div>
              <Link
                to="/thi-nghiem-kinh-dien"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground hover:border-primary/40"
              >
                <Compass className="size-3.5 text-primary" />
                {ALL_CLASSIC_EXPERIMENTS.length} thí nghiệm kinh điển
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURED_EXPERIMENTS.map((experiment) => (
                <article
                  key={experiment.id}
                  className="group surface-card flex flex-col overflow-hidden rounded-2xl"
                >
                  <div className="relative">
                    <ExperimentPhoto photoId={experiment.photoId} compact showCaption={false} />
                    <span className="absolute right-3 top-3 rounded-full bg-white/95 px-2 py-1 font-mono text-[10px] font-semibold text-[#0a3f35]">
                      {experiment.grade}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                    <div className="space-y-1.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-primary">
                        {experiment.domain}
                      </p>
                      <h3 className="text-sm font-bold leading-snug text-foreground group-hover:text-primary">
                        {experiment.title}
                      </h3>
                      <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                        {experiment.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 border-t border-border/70 pt-3">
                      {experiment.splat ? (
                        <Link
                          to="/mo-phong/$"
                          params={{ _splat: experiment.splat }}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-[11px] font-semibold text-primary-foreground hover:bg-primary/90"
                        >
                          <Play className="size-3" />
                          Chạy mô phỏng
                        </Link>
                      ) : (
                        <Link
                          to="/thi-nghiem-kinh-dien"
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-[11px] font-semibold text-primary-foreground hover:bg-primary/90"
                        >
                          <Play className="size-3" />
                          Mở thí nghiệm
                        </Link>
                      )}
                      <Link
                        to="/thi-nghiem-kinh-dien"
                        className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-2 text-[11px] font-medium text-foreground hover:bg-secondary"
                      >
                        <Compass className="size-3" />
                        Thiết bị
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ——— LESSON LIBRARY PREVIEW ——— */}
        <section className="border-b border-border bg-background px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl space-y-2">
                <span className="eyebrow">Thư viện bài học</span>
                <h2 className="display-title text-2xl font-bold sm:text-3xl">
                  Mỗi bài học có một hình ảnh đúng nội dung
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Bài lý thuyết, ví dụ và bài tập đều được gắn ảnh dụng cụ hoặc hiện tượng phù hợp
                  với chủ đề — không dùng một ảnh chung cho cả thư viện.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {GRADE_OPTIONS.map((grade) => (
                  <button
                    key={grade}
                    type="button"
                    onClick={() => setSelectedGrade(grade)}
                    className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                      selectedGrade === grade
                        ? "bg-primary text-primary-foreground"
                        : "border border-border bg-card text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {grade}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {gradeLessons.map((lesson) => (
                <LessonCard key={lesson.fullPath} lesson={lesson} compact />
              ))}
            </div>

            <div className="mt-8 flex justify-center">
              <Link
                to="/bai-hoc"
                search={{ grade: selectedGrade }}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-xs font-semibold text-foreground hover:border-primary/40"
              >
                <BookOpen className="size-4 text-primary" />
                Mở toàn bộ {curriculum.total} bài học
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* ——— INTERACTIVE LAB ——— */}
        <section className="relative overflow-hidden border-b border-border bg-[#07211b] px-4 py-16 text-white sm:px-6 sm:py-20 lg:px-8">
          <div className="absolute inset-0 lab-grid opacity-20" aria-hidden="true" />
          <div className="relative mx-auto max-w-7xl space-y-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl space-y-2">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7ee0c0]">
                  Thực hành ngay trên trình duyệt
                </span>
                <h2 className="display-title text-2xl font-bold sm:text-3xl">
                  Năm lĩnh vực mô phỏng tương tác
                </h2>
                <p className="text-sm leading-relaxed text-[#c8ded5]">
                  Kéo thanh trượt, đổi thông số và quan sát đồ thị thay đổi theo thời gian thực.
                  Đây là cùng một mô hình vật lý dùng trong các bài học của phòng Lab.
                </p>
              </div>
              <Link
                to="/mo-phong"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#c9f17c] px-4 py-2.5 text-xs font-bold text-[#07211b] hover:bg-[#d7f79b]"
              >
                <Play className="size-3.5" />
                Mở phòng Lab đầy đủ
              </Link>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/15 bg-white text-foreground shadow-2xl">
              <InteractivePhysicsLab initialDomain="co-hoc" compact />
            </div>
          </div>
        </section>

        {/* ——— PROGRESS TEASER ——— */}
        <section className="border-b border-border bg-background px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-6 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-2 lg:col-span-7">
              <span className="eyebrow">Tiến độ của bạn</span>
              <h2 className="text-xl font-bold sm:text-2xl">
                {hasProgress
                  ? "Bạn đang tiến bộ — tiếp tục từ nơi dừng lại"
                  : "Bắt đầu ghi lại hành trình thực nghiệm của bạn"}
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Tiến độ được lưu ngay trên trình duyệt này, không cần đăng nhập. Nếu có tài khoản,
                bạn có thể đồng bộ lịch sử làm bài giữa các thiết bị.
              </p>
              <div className="grid max-w-lg grid-cols-2 gap-3 pt-2 sm:grid-cols-4">
                {[
                  { label: "Bài đã xem", value: learningState.viewedLessons.length },
                  { label: "Lab hoàn thành", value: `${learningState.completedLabs.length}/5` },
                  { label: "Bài đã nộp", value: recentSubmissions.length },
                  { label: "Ghi chú", value: savedNotes },
                ].map((metric) => (
                  <div key={metric.label} className="rounded-xl border border-border bg-secondary/50 p-3">
                    <p className="font-mono text-xl font-bold text-primary">{metric.value}</p>
                    <p className="text-[11px] text-muted-foreground">{metric.label}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2.5 lg:col-span-5">
              <Link
                to="/thanh-tich"
                className="inline-flex items-center justify-between gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                <span className="flex items-center gap-2">
                  <Trophy className="size-4" />
                  Xem thành tích chi tiết
                </span>
                <ArrowRight className="size-4" />
              </Link>
              {recentSubmissions.slice(0, 2).map((submission) => (
                <Link
                  key={submission.id}
                  to="/mo-phong/$"
                  params={{ _splat: submission.lessonPath }}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border px-4 py-2.5 text-xs hover:border-primary/40"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{submission.title}</span>
                    <span className="text-[11px] text-muted-foreground">
                      Đúng {submission.correctCount}/{submission.totalQuestions} câu
                    </span>
                  </span>
                  <span className="font-mono text-sm font-bold text-primary">
                    {submission.score.toFixed(1)}đ
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ——— METHOD ——— */}
        <section className="border-b border-border bg-secondary/35 px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="mx-auto max-w-2xl space-y-2 text-center">
              <span className="eyebrow">Phương pháp thực nghiệm</span>
              <h2 className="display-title text-2xl font-bold sm:text-3xl">
                Bốn bước của một tiết thực hành
              </h2>
              <p className="text-sm text-muted-foreground">
                Đi từ quan sát dụng cụ thật đến kết luận có số liệu, giống cách một nhà vật lý làm
                việc trong phòng thí nghiệm.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {LEARNING_STEPS.map((step) => {
                const Icon = step.icon;
                const photo = getExperimentPhoto(step.photoId);
                return (
                  <div key={step.step} className="surface-card overflow-hidden rounded-2xl">
                    <div className="relative">
                      {photo && (
                        <img
                          src={photo.src}
                          alt={photo.title}
                          loading="lazy"
                          className="aspect-[16/9] w-full object-cover"
                        />
                      )}
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04120e]/75 to-transparent" />
                      <span className="absolute bottom-2.5 left-3 font-mono text-[11px] font-bold text-[#c9f17c]">
                        BƯỚC {step.step}
                      </span>
                    </div>
                    <div className="space-y-2 p-4">
                      <div className="flex items-center gap-2">
                        <span className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <Icon className="size-4" />
                        </span>
                        <h3 className="text-sm font-bold">{step.title}</h3>
                      </div>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ——— PHOTO ARCHIVE + MATERIALS ——— */}
        <section className="bg-background px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <span className="eyebrow">Thư viện ảnh thực nghiệm</span>
              <h2 className="display-title text-2xl font-bold sm:text-3xl">
                Hình ảnh có nguồn, không phải ảnh trang trí
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                Ảnh chụp thiết bị được ghi rõ tác giả, giấy phép và nguồn. Ảnh minh họa do phòng
                Lab dựng riêng cũng được ghi chú để bạn phân biệt với ảnh thực nghiệm.
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {archivePhotos.map((photo) => (
                  <figure key={photo.src} className="overflow-hidden rounded-xl border border-border bg-card">
                    <SmartImage
                      visual={photo}
                      className="aspect-square w-full"
                      sizes="(max-width: 640px) 50vw, 25vw"
                    />
                    <figcaption className="line-clamp-1 px-2 py-1.5 font-mono text-[9px] text-muted-foreground">
                      {photo.credit}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
                <div className="absolute right-0 top-0 size-40 rounded-full bg-primary/10 blur-2xl" aria-hidden="true" />
                <div className="relative space-y-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-primary">
                    <Waves className="size-3" />
                    Kho học liệu
                  </span>
                  <h3 className="text-xl font-bold">Đọc để hiểu, không chỉ để chép</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Chuyên đề lý thuyết, đề luyện tập và tài liệu ôn thi Lớp 10–12 được đồng bộ qua
                    Google Drive của Tổ Vật lý.
                  </p>
                  <ul className="space-y-1.5 pt-1 text-xs text-muted-foreground">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="size-3.5 text-primary" />
                      {FORMULA_DATABASE.length} công thức trọng tâm có máy tính
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="size-3.5 text-primary" />
                      Thí nghiệm kinh điển kèm câu hỏi vận dụng
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="size-3.5 text-primary" />
                      Truy cập công khai, không cần đăng nhập
                    </li>
                  </ul>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <Link
                      to="/tai-lieu"
                      className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                    >
                      <BookOpen className="size-4" />
                      Mở kho tài liệu
                    </Link>
                    <Link
                      to="/cong-thuc"
                      className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2.5 text-xs font-semibold hover:bg-secondary"
                    >
                      Sổ tay công thức
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ——— CLOSING ——— */}
        <section className="bg-secondary/40 px-4 pb-16 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl rounded-3xl border border-border bg-card p-8 text-center shadow-sm sm:p-12">
            <div className="mx-auto flex max-w-2xl flex-col items-center gap-3">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Award className="size-6" />
              </span>
              <h2 className="display-title text-2xl font-bold sm:text-3xl">
                Học Vật lý bằng cách tự tay kiểm chứng
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Bắt đầu với một thí nghiệm nhỏ, ghi lại điều bạn quan sát và so sánh với dự đoán.
                Đó là cách hiểu bản chất bền vững nhất.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Link
                  to="/mo-phong"
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  <FlaskConical className="size-4" />
                  Mở phòng Lab
                </Link>
                <Link
                  to="/luyen-tap"
                  className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold hover:bg-secondary"
                >
                  <ListChecks className="size-4" />
                  Luyện tập ngay
                </Link>
                <Link
                  to="/tai-khoan"
                  className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold hover:bg-secondary"
                >
                  <Users className="size-4" />
                  Tài khoản học sinh
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
