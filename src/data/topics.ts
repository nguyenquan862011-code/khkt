import type { LessonMeta } from "@/data/curriculum";

/**
 * Sáu lĩnh vực Vật lý của phòng thí nghiệm số Tam Giang.
 * Ảnh bìa là ảnh dụng cụ thí nghiệm được dựng riêng cho từng lĩnh vực
 * (xem public/images/topics). Ảnh minh họa thí nghiệm cụ thể nằm trong
 * `experiment-photos.ts` và đều có nguồn + giấy phép đi kèm.
 */
export type TopicId = "co-hoc" | "nhiet-hoc" | "dien-hoc" | "quang-hoc" | "song" | "hien-dai";

export interface PhysicsTopic {
  id: TopicId;
  name: string;
  english: string;
  tagline: string;
  description: string;
  image: string;
  accent: string;
  accentSoft: string;
  ink: string;
  keywords: string[];
  grades: string[];
  /** Câu mô tả dụng cụ thật xuất hiện trong ảnh bìa. */
  coverCaption: string;
}

export const PHYSICS_TOPICS: PhysicsTopic[] = [
  {
    id: "co-hoc",
    name: "Cơ học",
    english: "Mechanics",
    tagline: "Chuyển động, lực và năng lượng",
    description:
      "Đệm khí, cổng quang điện, con lắc và máng nghiêng — nơi định luật Newton trở thành những chuyển động quan sát được.",
    image: "/images/topics/co-hoc.jpg",
    accent: "#0f7d66",
    accentSoft: "#e3f5ec",
    ink: "#0a3f35",
    keywords: [
      "cơ học",
      "chuyển động",
      "lực",
      "newton",
      "rơi",
      "ném",
      "quán tính",
      "động lượng",
      "công",
      "năng lượng",
      "moment",
      "cân bằng",
      "ma sát",
      "đệm khí",
      "con lắc",
      "tròn đều",
      "hướng tâm",
      "sai số",
      "phép đo",
      "đo",
    ],
    grades: ["Lớp 10"],
    coverCaption:
      "Đệm khí tuyến tính có cổng quang điện, con lắc đơn trên giá đỡ và bộ quả cân — ảnh dựng cho chủ đề Cơ học.",
  },
  {
    id: "nhiet-hoc",
    name: "Nhiệt học",
    english: "Thermodynamics",
    tagline: "Nhiệt độ, khí lý tưởng và năng lượng",
    description:
      "Nhiệt lượng kế bằng đồng, xy-lanh khí và nhiệt kế điện tử giúp nhìn thấy quá trình truyền nhiệt và biến đổi trạng thái khí.",
    image: "/images/topics/nhiet-hoc.jpg",
    accent: "#b45309",
    accentSoft: "#fdf1e3",
    ink: "#5b2c08",
    keywords: [
      "nhiệt",
      "chất khí",
      "khí lý tưởng",
      "đẳng nhiệt",
      "đẳng tích",
      "đẳng áp",
      "nhiệt lượng",
      "nhiệt dung",
      "cân bằng nhiệt",
      "động học phân tử",
      "hơi nước",
      "ẩm",
    ],
    grades: ["Lớp 12"],
    coverCaption:
      "Nhiệt lượng kế đồng có nhiệt kế và que khuấy, xy-lanh chứa khí và cốc nước nóng — ảnh dựng cho chủ đề Nhiệt học.",
  },
  {
    id: "dien-hoc",
    name: "Điện học",
    english: "Electricity & Magnetism",
    tagline: "Mạch điện, điện trường và từ trường",
    description:
      "Bo mạch, đồng hồ vạn năng, máy phát xung và cuộn dây — kiểm chứng định luật Ohm, cảm ứng điện từ và lực Lorentz.",
    image: "/images/topics/dien-hoc.jpg",
    accent: "#1d4ed8",
    accentSoft: "#e8edfc",
    ink: "#132a66",
    keywords: [
      "điện",
      "điện trở",
      "ohm",
      "mạch",
      "dòng điện",
      "tụ điện",
      "điện dung",
      "công suất điện",
      "nguồn điện",
      "từ trường",
      "từ thông",
      "cảm ứng",
      "lorentz",
      "ampe",
      "cuộn cảm",
      "solenoid",
      "hall",
      "oersted",
    ],
    grades: ["Lớp 11", "Lớp 12"],
    coverCaption:
      "Bo mạch thực hành, đồng hồ vạn năng, nguồn một chiều, cuộn dây và dao động ký — ảnh dựng cho chủ đề Điện học.",
  },
  {
    id: "quang-hoc",
    name: "Quang học",
    english: "Optics",
    tagline: "Ánh sáng, thấu kính và quang phổ",
    description:
      "Băng quang học, lăng kính tán sắc và chùm laser — truy vết đường đi của ánh sáng qua thấu kính, khe hẹp và môi trường khúc xạ.",
    image: "/images/topics/quang-hoc.jpg",
    accent: "#7c3aed",
    accentSoft: "#f1ebfe",
    ink: "#3b1178",
    keywords: [
      "quang",
      "ánh sáng",
      "lăng kính",
      "tán sắc",
      "thấu kính",
      "khúc xạ",
      "phản xạ",
      "gương",
      "giao thoa ánh sáng",
      "nhiễu xạ ánh sáng",
      "quang phổ",
      "photon",
      "quang điện",
      "phân cực",
    ],
    grades: ["Lớp 11", "Lớp 12"],
    coverCaption:
      "Băng quang học với laser, hai thấu kính hội tụ, lăng kính tam giác và màn hứng quang phổ — ảnh dựng cho chủ đề Quang học.",
  },
  {
    id: "song",
    name: "Sóng",
    english: "Waves & Oscillations",
    tagline: "Dao động, sóng cơ và âm học",
    description:
      "Bể gợn sóng hai nguồn, âm thoa và sóng dừng trên dây — quan sát pha, bước sóng và các vân giao thoa ngay trên mặt nước.",
    image: "/images/topics/song.jpg",
    accent: "#0e7490",
    accentSoft: "#e2f4f8",
    ink: "#0a3d4a",
    keywords: [
      "sóng",
      "dao động",
      "giao thoa",
      "nhiễu xạ",
      "sóng dừng",
      "sóng âm",
      "âm học",
      "tần số",
      "bước sóng",
      "chu kỳ",
      "biên độ",
      "cộng hưởng",
      "doppler",
      "ripple",
      "sóng nước",
    ],
    grades: ["Lớp 11"],
    coverCaption:
      "Bể gợn sóng với vân giao thoa hai nguồn, âm thoa trên hộp cộng hưởng và dao động ký hiển thị sóng hình sin — ảnh dựng cho chủ đề Sóng.",
  },
  {
    id: "hien-dai",
    name: "Vật lý hiện đại",
    english: "Modern Physics",
    tagline: "Hạt nhân, lượng tử và bức xạ",
    description:
      "Buồng mây, máy đếm Geiger và ống quang điện — chạm tới thế giới nguyên tử, phóng xạ và lượng tử hóa năng lượng.",
    image: "/images/topics/hien-dai.jpg",
    accent: "#9333ea",
    accentSoft: "#f4e9fd",
    ink: "#45117a",
    keywords: [
      "hạt nhân",
      "phóng xạ",
      "nguyên tử",
      "lượng tử",
      "bohr",
      "rutherford",
      "compton",
      "tương đối",
      "hiện đại",
      "bán rã",
      "tia",
      "quang điện",
      "lượng tử ánh sáng",
      "vật lý hạt",
    ],
    grades: ["Lớp 12"],
    coverCaption:
      "Buồng mây ghi vệt hạt, máy đếm Geiger và ống quang điện — ảnh dựng cho chủ đề Vật lý hiện đại.",
  },
];

export const TOPIC_BY_ID: Record<TopicId, PhysicsTopic> = PHYSICS_TOPICS.reduce(
  (acc, topic) => {
    acc[topic.id] = topic;
    return acc;
  },
  {} as Record<TopicId, PhysicsTopic>,
);

/** Bỏ dấu tiếng Việt để so khớp từ khóa ổn định. */
export function normalizeVi(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
}

const HAYSTACK_KEYS = ["name", "part", "topic", "lesson"] as const;

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Đếm số lần một từ khóa xuất hiện trọn từ trong chuỗi đã chuẩn hóa.
 * So khớp theo ranh giới từ để "ẩm" (am) không khớp nhầm vào "làm" (lam),
 * hay "đo" (do) không khớp nhầm vào "dòng" (dong).
 */
export function countKeywordHits(haystack: string, keyword: string): number {
  const needle = normalizeVi(keyword);
  if (!needle) return 0;
  const pattern = new RegExp(`(?<![a-z0-9])${escapeRegExp(needle)}(?![a-z0-9])`, "g");
  return haystack.match(pattern)?.length ?? 0;
}

/**
 * Gán một bài học vào lĩnh vực Vật lý dựa trên tên phần/chủ đề/bài.
 * Thứ tự ưu tiên: từ khóa chuyên biệt (hiện đại → quang → nhiệt → điện → sóng → cơ).
 */
export function getLessonTopic(lesson: LessonMeta): PhysicsTopic {
  const hay = normalizeVi(HAYSTACK_KEYS.map((key) => lesson[key]).join(" "));

  const priority: TopicId[] = ["hien-dai", "quang-hoc", "nhiet-hoc", "dien-hoc", "song", "co-hoc"];
  let best: { topic: PhysicsTopic; score: number } | null = null;

  for (const id of priority) {
    const topic = TOPIC_BY_ID[id];
    let score = 0;
    for (const keyword of topic.keywords) {
      const hits = countKeywordHits(hay, keyword);
      if (hits > 0) score += hits * (keyword.length >= 8 ? 2 : 1);
    }
    if (score > 0 && (!best || score > best.score)) best = { topic, score };
  }

  if (best) return best.topic;

  if (lesson.grade === "Lớp 11") return TOPIC_BY_ID.song;
  if (lesson.grade === "Lớp 12") return TOPIC_BY_ID["dien-hoc"];
  return TOPIC_BY_ID["co-hoc"];
}

export function countLessonsByTopic(lessons: LessonMeta[]): Record<TopicId, number> {
  const counts = {
    "co-hoc": 0,
    "nhiet-hoc": 0,
    "dien-hoc": 0,
    "quang-hoc": 0,
    song: 0,
    "hien-dai": 0,
  } satisfies Record<TopicId, number>;

  for (const lesson of lessons) {
    counts[getLessonTopic(lesson).id] += 1;
  }
  return counts;
}

/** Nhãn ngắn dùng cho bộ lọc và breadcrumb. */
export function getTopicBySlug(slug: string | undefined): PhysicsTopic | undefined {
  return PHYSICS_TOPICS.find((topic) => topic.id === slug);
}
