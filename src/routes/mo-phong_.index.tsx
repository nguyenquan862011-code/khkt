import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { Footer } from "@/components/footer";
import { InteractivePhysicsLab } from "@/components/interactive-physics-lab";
import { ExperimentPhoto } from "@/components/experiment-photo";
import { LessonCard } from "@/components/lesson-card";
import { SmartImage } from "@/components/smart-image";
import { curriculum } from "@/data/curriculum";
import { ALL_CLASSIC_EXPERIMENTS } from "@/data/classic-experiments";
import { PHYSICS_TOPICS, countLessonsByTopic, getLessonTopic } from "@/data/topics";
import { fromTopic } from "@/data/visuals";
import {
  ArrowRight,
  BookOpen,
  Compass,
  FlaskConical,
  History,
  ListChecks,
  Play,
  Search,
  Sliders,
  Sparkles,
  Microscope,
  Ruler,
} from "lucide-react";

export const Route = createFileRoute("/mo-phong_/")({
  head: () => ({
    meta: [
      { title: "Phòng Lab Vật lý tương tác | Trường THPT Tam Giang" },
      {
        name: "description",
        content:
          "Phòng thí nghiệm Vật lý số với 5 lĩnh vực mô phỏng tương tác, 777 bài học theo giáo trình và 42 thí nghiệm kinh điển có ảnh dụng cụ thật.",
      },
      { property: "og:title", content: "Phòng Lab Vật lý tương tác | THPT Tam Giang" },
      {
        property: "og:description",
        content: "Thay đổi thông số, quan sát đồ thị và kiểm chứng định luật trong 5 lĩnh vực Vật lý.",
      },
    ],
  }),
  component: LabHubPage,
});

const GRADES = ["Lớp 10", "Lớp 11", "Lớp 12"] as const;

const LAB_DOMAINS = [
  {
    id: "co-hoc",
    name: "Cơ học",
    description: "Chuyển động, lực, năng lượng và va chạm.",
    photoId: "newton",
  },
  {
    id: "dao-dong-song",
    name: "Dao động & Sóng",
    description: "Con lắc, sóng dừng, giao thoa và âm học.",
    photoId: "standing-wave",
  },
  {
    id: "nhiet-hoc",
    name: "Nhiệt học",
    description: "Khí lý tưởng, nhiệt lượng và cân bằng nhiệt.",
    photoId: "nhiet-hoc",
  },
  {
    id: "dien-tu",
    name: "Điện – Từ",
    description: "Mạch điện, cảm ứng và lực từ.",
    photoId: "dien-tu",
  },
  {
    id: "quang-hoc",
    name: "Quang học",
    description: "Khúc xạ, thấu kính và tán sắc ánh sáng.",
    photoId: "quang-hoc",
  },
] as const;

const SHOWCASE_EXPERIMENT_IDS = [
  "ce01-galilei-roi-tu-do",
  "ce03-con-lac-don-chu-ky",
  "ce09-giao-thoa-khe-young",
  "ce14-boyle-mariotte-dang-nhiet",
  "ce19-cam-ung-faraday",
  "ce24-newton-tan-sac-lang-kinh",
  "ce25-hieu-ung-quang-dien",
  "ce26-rutherford-tan-xa-hat-alpha",
];

function LabHubPage() {
  const [grade, setGrade] = useState<(typeof GRADES)[number]>("Lớp 10");
  const [query, setQuery] = useState("");

  const lessons = useMemo(() => Object.values(curriculum.lessons), []);
  const topicCounts = useMemo(() => countLessonsByTopic(lessons), [lessons]);
  const classicExperiments = useMemo(
    () =>
      SHOWCASE_EXPERIMENT_IDS.map((id) =>
        ALL_CLASSIC_EXPERIMENTS.find((experiment) => experiment.id === id),
      ).filter((experiment): experiment is NonNullable<typeof experiment> => Boolean(experiment)),
    [],
  );

  const lessonResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = q
      ? lessons.filter((lesson) =>
          `${lesson.name} ${lesson.topic} ${lesson.lesson} ${lesson.part}`.toLowerCase().includes(q),
        )
      : lessons.filter((lesson) => lesson.grade === grade);
    return base.slice(0, 8);
  }, [lessons, query, grade]);

  const gradeCounts = useMemo(
    () => ({
      "Lớp 10": lessons.filter((lesson) => lesson.grade === "Lớp 10").length,
      "Lớp 11": lessons.filter((lesson) => lesson.grade === "Lớp 11").length,
      "Lớp 12": lessons.filter((lesson) => lesson.grade === "Lớp 12").length,
    }),
    [lessons],
  );

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader currentPath="/mo-phong" />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden deep-panel text-white">
          <div className="absolute inset-0 lab-grid lab-grid-fade opacity-25" aria-hidden="true" />
          <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#7ee0c0]/30 bg-white/5 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#c9f17c]">
                  <FlaskConical className="size-3.5" />
                  Phòng Lab số · {curriculum.total} bài · 5 lĩnh vực
                </span>
                <h1 className="display-title text-3xl font-extrabold sm:text-4xl lg:text-5xl">
                  Tự tay thay đổi thông số,
                  <br />
                  <span className="bg-gradient-to-r from-[#c9f17c] to-[#7ee0c0] bg-clip-text text-transparent">
                    tự mình kiểm chứng định luật
                  </span>
                </h1>
                <p className="max-w-2xl text-sm leading-relaxed text-[#c8ded5]">
                  Năm bàn thí nghiệm tương tác, thư viện 777 bài học theo giáo trình và 42 thí
                  nghiệm kinh điển có ảnh dụng cụ thật. Chọn một lĩnh vực để bắt đầu.
                </p>
                <div className="flex flex-wrap gap-2">
                  <a
                    href="#lab-tuong-tac"
                    className="inline-flex items-center gap-2 rounded-full bg-[#c9f17c] px-4 py-2.5 text-xs font-bold text-[#07211b] hover:bg-[#d7f79b]"
                  >
                    <Play className="size-3.5" />
                    Chạy mô phỏng
                  </a>
                  <Link
                    to="/bai-hoc"
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-semibold hover:bg-white/10"
                  >
                    <BookOpen className="size-3.5" />
                    Thư viện bài học
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="grid grid-cols-2 gap-3">
                  {PHYSICS_TOPICS.slice(0, 4).map((topic) => (
                    <Link
                      key={topic.id}
                      to="/bai-hoc"
                      search={{ topic: topic.id }}
                      className="group overflow-hidden rounded-xl border border-white/15 bg-white/5"
                    >
                      <SmartImage
                        visual={fromTopic(topic)}
                        className="aspect-[4/3] w-full"
                        imageClassName="transition-transform duration-500 group-hover:scale-105"
                        sizes="20vw"
                      />
                      <span className="flex items-center justify-between px-2.5 py-1.5 text-[11px] font-semibold">
                        {topic.name}
                        <span className="font-mono text-[9px] text-[#a3c2b7]">
                          {topicCounts[topic.id]} bài
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Domains */}
        <section className="border-b border-border bg-background px-4 py-10 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="eyebrow">Chọn bàn thí nghiệm</span>
                <h2 className="display-title mt-1 text-2xl font-bold">Năm lĩnh vực mô phỏng</h2>
              </div>
              <Link
                to="/thi-nghiem-kinh-dien"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
              >
                Xem 42 thí nghiệm kinh điển
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {LAB_DOMAINS.map((domain) => (
                <a
                  key={domain.id}
                  href="#lab-tuong-tac"
                  className="group surface-card overflow-hidden rounded-2xl"
                >
                  <div className="relative">
                    <ExperimentPhoto photoId={domain.photoId} compact showCaption={false} />
                    <div className="pointer-events-none absolute inset-0 photo-scrim" aria-hidden="true" />
                    <div className="absolute inset-x-3 bottom-2.5">
                      <h3 className="text-sm font-bold text-white">{domain.name}</h3>
                    </div>
                  </div>
                  <p className="px-3 py-2.5 text-[11px] leading-relaxed text-muted-foreground">
                    {domain.description}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Interactive lab */}
        <section
          id="lab-tuong-tac"
          className="scroll-mt-20 border-b border-border bg-secondary/35 px-4 py-10 sm:px-6 sm:py-12 lg:px-8"
        >
          <div className="mx-auto max-w-7xl space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="eyebrow">Bàn thí nghiệm tương tác</span>
                <h2 className="display-title mt-1 text-2xl font-bold">
                  Thay đổi thông số · quan sát · ghi số liệu
                </h2>
              </div>
              <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
                Mỗi lĩnh vực có thanh trượt thông số, giá trị đo tức thời và đồ thị. Kết quả hiển
                thị được tính trực tiếp từ mô hình vật lý, không phải số liệu dựng sẵn.
              </p>
            </div>
            <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
              <InteractivePhysicsLab initialDomain="co-hoc" />
            </div>
          </div>
        </section>

        {/* Classic experiments */}
        <section className="border-b border-border bg-background px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="eyebrow">Bộ sưu tập dụng cụ</span>
                <h2 className="display-title mt-1 text-2xl font-bold">Thí nghiệm kinh điển</h2>
              </div>
              <Link
                to="/thi-nghiem-kinh-dien"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
              >
                Mở toàn bộ {ALL_CLASSIC_EXPERIMENTS.length} thí nghiệm
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {classicExperiments.map((experiment) => (
                <Link
                  key={experiment.id}
                  to="/thi-nghiem-kinh-dien"
                  className="group surface-card overflow-hidden rounded-2xl"
                >
                  <ExperimentPhoto photoId={experiment.id} compact showCaption={false} />
                  <div className="space-y-1 p-3.5">
                    <p className="font-mono text-[10px] uppercase tracking-wider text-primary">
                      {experiment.code} · {experiment.scientist}
                    </p>
                    <h3 className="line-clamp-2 text-xs font-bold leading-snug group-hover:text-primary">
                      {experiment.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Lesson navigator */}
        <section className="border-b border-border bg-secondary/30 px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl space-y-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <span className="eyebrow">Giáo trình {curriculum.total} bài</span>
                <h2 className="display-title mt-1 text-2xl font-bold">Tìm bài học theo khối lớp</h2>
              </div>
              <div className="relative w-full lg:max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Tìm nhanh trong 777 bài…"
                  className="w-full rounded-xl border border-border bg-card py-2.5 pl-9 pr-3 text-xs outline-none focus:border-primary"
                  aria-label="Tìm bài học"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {GRADES.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    setGrade(option);
                    setQuery("");
                  }}
                  className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                    !query && grade === option
                      ? "bg-primary text-primary-foreground"
                      : "border border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {option} · {gradeCounts[option]} bài
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {lessonResults.map((lesson) => (
                <LessonCard key={lesson.fullPath} lesson={lesson} compact />
              ))}
            </div>

            <div className="flex flex-wrap justify-center gap-2 pt-1">
              <Link
                to="/bai-hoc"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground"
              >
                Mở thư viện đầy đủ
                <ArrowRight className="size-3.5" />
              </Link>
              <Link
                to="/luyen-tap"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5 text-xs font-semibold hover:border-primary/40"
              >
                <ListChecks className="size-3.5" />
                Luyện tập theo bài
              </Link>
            </div>
          </div>
        </section>

        {/* Tools */}
        <section className="bg-background px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-4 md:grid-cols-3">
            {[
              {
                to: "/thi-nghiem-kinh-dien" as const,
                icon: History,
                title: "Thí nghiệm kinh điển",
                description:
                  "Ảnh thiết bị, mục tiêu, dụng cụ, bảng số liệu và câu hỏi vận dụng cho từng thí nghiệm.",
              },
              {
                to: "/thiet-ke-thi-nghiem" as const,
                icon: Sliders,
                title: "Thiết kế thí nghiệm",
                description:
                  "Chọn dụng cụ, bố trí phép đo và tính sai số trước khi bước vào phòng Lab thật.",
              },
              {
                to: "/cong-thuc" as const,
                icon: Ruler,
                title: "Sổ tay công thức",
                description:
                  "Công thức trọng tâm, đại lượng, thứ nguyên và máy tính thay số trực tiếp.",
              },
            ].map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.to}
                  to={tool.to}
                  className="group surface-card flex flex-col gap-2 rounded-2xl p-5"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="text-sm font-bold group-hover:text-primary">{tool.title}</h3>
                  <p className="text-xs leading-relaxed text-muted-foreground">{tool.description}</p>
                  <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-primary">
                    Mở công cụ
                    <ArrowRight className="size-3" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Photo note */}
        <section className="bg-secondary/40 px-4 py-10 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-7xl flex-col items-start gap-3 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Microscope className="size-5" />
              </span>
              <div>
                <p className="text-sm font-semibold">Ảnh trong phòng Lab đều có nguồn</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                  Ảnh thực nghiệm ghi rõ tác giả, giấy phép và nguồn; ảnh dựng minh họa được ghi
                  chú riêng. Không dùng ảnh trang trí không liên quan nội dung.
                </p>
              </div>
            </div>
            <Link
              to="/nguon-ban-quyen"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-3.5 py-2 text-[11px] font-semibold hover:border-primary/40"
            >
              <Compass className="size-3.5 text-primary" />
              Nguồn & bản quyền
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
