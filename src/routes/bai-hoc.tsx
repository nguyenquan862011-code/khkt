import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { Footer } from "@/components/footer";
import { LessonCard } from "@/components/lesson-card";
import { SmartImage } from "@/components/smart-image";
import { curriculum, type LessonMeta } from "@/data/curriculum";
import {
  PHYSICS_TOPICS,
  TOPIC_BY_ID,
  countLessonsByTopic,
  getLessonTopic,
  type TopicId,
} from "@/data/topics";
import { fromTopic } from "@/data/visuals";
import {
  ArrowRight,
  BookOpen,
  BookMarked,
  Filter,
  GraduationCap,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";

type LessonKind = LessonMeta["kind"];

interface LessonSearch {
  topic?: TopicId | undefined;
  grade?: string | undefined;
  q?: string | undefined;
  kind?: LessonKind | undefined;
}

const GRADE_OPTIONS = ["Tất cả khối", "Lớp 10", "Lớp 11", "Lớp 12"] as const;
const KIND_OPTIONS: { id: "all" | LessonKind; label: string }[] = [
  { id: "all", label: "Mọi loại" },
  { id: "theory", label: "Lý thuyết" },
  { id: "example", label: "Ví dụ" },
  { id: "exercise", label: "Bài tập" },
  { id: "practice", label: "Thực hành" },
];

const PAGE_SIZE = 24;

export const Route = createFileRoute("/bai-hoc")({
  validateSearch: (search: Record<string, unknown>): LessonSearch => ({
    topic: typeof search["topic"] === "string" ? (search["topic"] as TopicId) : undefined,
    grade: typeof search["grade"] === "string" ? search["grade"] : undefined,
    q: typeof search["q"] === "string" ? search["q"] : undefined,
    kind: typeof search["kind"] === "string" ? (search["kind"] as LessonKind) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Thư viện bài học Vật lý | Trường THPT Tam Giang" },
      {
        name: "description",
        content:
          "Tra cứu 777 bài học Vật lý Lớp 10–12 theo lĩnh vực, khối lớp và loại bài. Mỗi bài có ảnh dụng cụ, thí nghiệm minh họa và mô phỏng tương tác.",
      },
      { property: "og:title", content: "Thư viện bài học Vật lý | Trường THPT Tam Giang" },
      {
        property: "og:description",
        content: "777 bài học Vật lý có ảnh minh họa đúng nội dung và mô phỏng tương tác.",
      },
    ],
  }),
  component: LessonLibraryPage,
});

function LessonLibraryPage() {
  const searchParams = Route.useSearch();
  const navigate = useNavigate();

  const [query, setQuery] = useState(searchParams.q ?? "");
  const [topicFilter, setTopicFilter] = useState<TopicId | "all">(searchParams.topic ?? "all");
  const [gradeFilter, setGradeFilter] = useState<string>(
    searchParams.grade && GRADE_OPTIONS.includes(searchParams.grade as never)
      ? searchParams.grade
      : "Tất cả khối",
  );
  const [kindFilter, setKindFilter] = useState<"all" | LessonKind>(searchParams.kind ?? "all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    setTopicFilter(searchParams.topic ?? "all");
    setGradeFilter(searchParams.grade ?? "Tất cả khối");
    if (searchParams.q !== undefined) setQuery(searchParams.q);
    setKindFilter(searchParams.kind ?? "all");
  }, [searchParams.topic, searchParams.grade, searchParams.q, searchParams.kind]);

  const lessons = useMemo(() => Object.values(curriculum.lessons), []);
  const topicCounts = useMemo(() => countLessonsByTopic(lessons), [lessons]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return lessons.filter((lesson) => {
      if (topicFilter !== "all" && getLessonTopic(lesson).id !== topicFilter) return false;
      if (gradeFilter !== "Tất cả khối" && lesson.grade !== gradeFilter) return false;
      if (kindFilter !== "all" && lesson.kind !== kindFilter) return false;
      if (!q) return true;
      const hay = `${lesson.name} ${lesson.topic} ${lesson.lesson} ${lesson.part}`.toLowerCase();
      return hay.includes(q);
    });
  }, [lessons, topicFilter, gradeFilter, kindFilter, query]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [topicFilter, gradeFilter, kindFilter, query]);

  const updateRouteSearch = (next: LessonSearch) => {
    navigate({ to: "/bai-hoc", search: next, replace: true });
  };

  const handleTopicChange = (topic: TopicId | "all") => {
    setTopicFilter(topic);
    updateRouteSearch({
      topic: topic === "all" ? undefined : topic,
      grade: gradeFilter === "Tất cả khối" ? undefined : gradeFilter,
      kind: kindFilter === "all" ? undefined : kindFilter,
    });
  };

  const handleGradeChange = (grade: string) => {
    setGradeFilter(grade);
    updateRouteSearch({
      topic: topicFilter === "all" ? undefined : topicFilter,
      grade: grade === "Tất cả khối" ? undefined : grade,
      kind: kindFilter === "all" ? undefined : kindFilter,
    });
  };

  const resetFilters = () => {
    setQuery("");
    setTopicFilter("all");
    setGradeFilter("Tất cả khối");
    setKindFilter("all");
    updateRouteSearch({});
  };

  const activeTopic = topicFilter !== "all" ? TOPIC_BY_ID[topicFilter] : null;
  const hasFilters =
    query.trim().length > 0 ||
    topicFilter !== "all" ||
    gradeFilter !== "Tất cả khối" ||
    kindFilter !== "all";

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader currentPath="/bai-hoc" />

      <main className="flex-1">
        {/* Page hero */}
        <section className="relative overflow-hidden border-b border-border bg-secondary/50">
          <div className="absolute inset-0 lab-grid opacity-40" aria-hidden="true" />
          <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="space-y-3 lg:col-span-7">
                <span className="eyebrow">Thư viện bài học · {curriculum.total} bài</span>
                <h1 className="display-title text-3xl font-extrabold sm:text-4xl">
                  Tìm đúng bài, đúng thí nghiệm
                </h1>
                <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  Lọc theo lĩnh vực Vật lý, khối lớp và loại bài. Mỗi thẻ bài học dùng ảnh dụng cụ
                  hoặc hiện tượng khớp với nội dung, kèm mô phỏng tương tác khi mở bài.
                </p>
                <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
                  {GRADE_OPTIONS.slice(1).map((grade) => {
                    const count = lessons.filter((lesson) => lesson.grade === grade).length;
                    return (
                      <button
                        key={grade}
                        type="button"
                        onClick={() => handleGradeChange(grade)}
                        className="rounded-full border border-border bg-card px-3 py-1.5 font-medium text-muted-foreground hover:border-primary/40 hover:text-foreground"
                      >
                        {grade} · <span className="font-mono">{count}</span> bài
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-5">
                {activeTopic ? (
                  <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                    <SmartImage
                      visual={fromTopic(activeTopic)}
                      className="aspect-[16/9] w-full"
                      sizes="(max-width: 1024px) 100vw, 40vw"
                    />
                    <div className="space-y-1 p-4">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-primary">
                        Đang xem · {activeTopic.english}
                      </p>
                      <h2 className="text-base font-bold">{activeTopic.name}</h2>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {activeTopic.description}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-2.5">
                    {PHYSICS_TOPICS.map((topic) => (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => handleTopicChange(topic.id)}
                        className="group overflow-hidden rounded-xl border border-border bg-card text-left shadow-sm transition-colors hover:border-primary/40"
                      >
                        <SmartImage
                          visual={fromTopic(topic)}
                          className="aspect-[4/3] w-full"
                          imageClassName="transition-transform duration-500 group-hover:scale-105"
                          sizes="15vw"
                        />
                        <span className="block px-2 py-1.5 text-[10px] font-semibold leading-tight">
                          {topic.name}
                          <span className="mt-0.5 block font-mono text-[9px] font-normal text-muted-foreground">
                            {topicCounts[topic.id]} bài
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Search + filters */}
        <section className="border-b border-border bg-background">
          <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    if (searchParams.q) updateRouteSearch({ ...searchParams, q: undefined });
                  }}
                  placeholder="Tìm theo tên bài, chủ đề hoặc nội dung — ví dụ: sai số, giao thoa, từ trường..."
                  className="w-full rounded-xl border border-border bg-card py-3 pl-10 pr-10 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/80 focus:border-primary"
                  aria-label="Tìm kiếm bài học"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground"
                    aria-label="Xóa từ khóa"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5 text-xs">
                  <GraduationCap className="size-4 text-primary" />
                  <span className="sr-only">Chọn khối lớp</span>
                  <select
                    value={gradeFilter}
                    onChange={(event) => handleGradeChange(event.target.value)}
                    className="bg-transparent text-xs font-medium outline-none"
                  >
                    {GRADE_OPTIONS.map((grade) => (
                      <option key={grade} value={grade}>
                        {grade}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2.5 text-xs">
                  <Filter className="size-4 text-primary" />
                  <span className="sr-only">Chọn loại bài</span>
                  <select
                    value={kindFilter}
                    onChange={(event) => {
                      const value = event.target.value as "all" | LessonKind;
                      setKindFilter(value);
                      updateRouteSearch({
                        ...searchParams,
                        kind: value === "all" ? undefined : value,
                      });
                    }}
                    className="bg-transparent text-xs font-medium outline-none"
                  >
                    {KIND_OPTIONS.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>

                {hasFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2.5 text-xs font-medium text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-3.5" />
                    Xóa lọc
                  </button>
                )}
              </div>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar" role="tablist" aria-label="Lọc theo lĩnh vực">
              <button
                type="button"
                role="tab"
                aria-selected={topicFilter === "all"}
                onClick={() => handleTopicChange("all")}
                className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                  topicFilter === "all"
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                Tất cả lĩnh vực · {lessons.length}
              </button>
              {PHYSICS_TOPICS.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  role="tab"
                  aria-selected={topicFilter === topic.id}
                  onClick={() => handleTopicChange(topic.id)}
                  className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                    topicFilter === topic.id
                      ? "text-white"
                      : "border border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                  style={topicFilter === topic.id ? { backgroundColor: topic.accent } : undefined}
                >
                  {topic.name} · {topicCounts[topic.id]}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Results */}
        <section className="bg-background px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div className="mx-auto max-w-7xl space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">{filtered.length}</span> bài học
                {activeTopic ? ` trong ${activeTopic.name}` : ""}
                {gradeFilter !== "Tất cả khối" ? ` · ${gradeFilter}` : ""}
              </p>
              <p className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <SlidersHorizontal className="size-3.5" />
                Đang hiển thị {Math.min(visibleCount, filtered.length)} / {filtered.length}
              </p>
            </div>

            {filtered.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center">
                <BookOpen className="mx-auto size-8 text-muted-foreground/60" />
                {activeTopic && topicCounts[activeTopic.id] === 0 ? (
                  <>
                    <h2 className="mt-3 text-base font-semibold">
                      Chuyên đề {activeTopic.name} đang được bổ sung
                    </h2>
                    <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-muted-foreground">
                      Thư viện bài học của chuyên đề này chưa có nội dung. Trong lúc chờ, bạn có
                      thể xem các thí nghiệm kinh điển thuộc Vật lý hiện đại.
                    </p>
                    <Link
                      to="/thi-nghiem-kinh-dien"
                      className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
                    >
                      Xem thí nghiệm Vật lý hiện đại
                    </Link>
                  </>
                ) : (
                  <>
                    <h2 className="mt-3 text-base font-semibold">Không tìm thấy bài học phù hợp</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Thử một từ khóa ngắn hơn hoặc bỏ bớt bộ lọc khối lớp / loại bài.
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
                    >
                      Xóa toàn bộ bộ lọc
                    </button>
                  </>
                )}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {filtered.slice(0, visibleCount).map((lesson) => (
                    <LessonCard key={lesson.fullPath} lesson={lesson} />
                  ))}
                </div>

                {visibleCount < filtered.length && (
                  <div className="flex justify-center pt-2">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
                      className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-xs font-semibold hover:border-primary/40"
                    >
                      Xem thêm {Math.min(PAGE_SIZE, filtered.length - visibleCount)} bài
                      <ArrowRight className="size-3.5 text-primary" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        {/* Cross links */}
        <section className="border-t border-border bg-secondary/40 px-4 py-10 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-4 sm:grid-cols-3">
            {[
              {
                to: "/mo-phong" as const,
                title: "Phòng Lab tương tác",
                description: "Chạy mô phỏng 5 lĩnh vực với thanh trượt thông số và đồ thị thời gian thực.",
                icon: BookMarked,
              },
              {
                to: "/luyen-tap" as const,
                title: "Luyện tập & chấm điểm",
                description: "Làm bài theo khối lớp, mức độ và dạng câu; xem lời giải chi tiết.",
                icon: BookOpen,
              },
              {
                to: "/thi-nghiem-kinh-dien" as const,
                title: "42 thí nghiệm kinh điển",
                description: "Ảnh thiết bị thật, bảng số liệu và câu hỏi vận dụng cho từng thí nghiệm.",
                icon: ArrowRight,
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <Link
                  key={card.to}
                  to={card.to}
                  className="group surface-card flex flex-col gap-2 rounded-2xl p-4"
                >
                  <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-4" />
                  </span>
                  <span className="text-sm font-semibold group-hover:text-primary">{card.title}</span>
                  <span className="text-xs leading-relaxed text-muted-foreground">
                    {card.description}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
