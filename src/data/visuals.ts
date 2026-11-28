import { curriculum, type LessonMeta } from "@/data/curriculum";
import { EXPERIMENT_PHOTOS, getExperimentPhoto } from "@/data/experiment-photos";
import {
  countKeywordHits,
  getLessonTopic,
  normalizeVi,
  type PhysicsTopic,
  type TopicId,
} from "@/data/topics";

export interface VisualAsset {
  src: string;
  webp: string;
  avif: string;
  alt: string;
  caption: string;
  credit?: string;
  /** true = ảnh chụp thực nghiệm, false = ảnh dựng minh họa. */
  isPhoto: boolean;
}

/** Đổi đuôi ảnh sang WebP/AVIF cùng thư mục (sinh bởi scripts/optimize-images.mjs). */
export function imageVariants(src: string): { src: string; webp: string; avif: string } {
  const base = src.replace(/\.(jpe?g|png)$/i, "");
  return { src, webp: `${base}.webp`, avif: `${base}.avif` };
}

function fromPhoto(photoId: string): VisualAsset | null {
  const photo = getExperimentPhoto(photoId);
  if (!photo) return null;
  const variants = imageVariants(photo.src);
  return {
    ...variants,
    alt: photo.title,
    caption: photo.caption,
    credit: `${photo.author} · ${photo.license} · ${photo.sourceName}`,
    isPhoto: photo.kind !== "illustration",
  };
}

export function fromTopic(topic: PhysicsTopic): VisualAsset {
  const variants = imageVariants(topic.image);
  return {
    ...variants,
    alt: `Ảnh minh họa dụng cụ thí nghiệm ${topic.name} của phòng Lab Tam Giang`,
    caption: topic.coverCaption,
    credit: "Ảnh dựng minh họa cho phòng thí nghiệm số Tam Giang",
    isPhoto: false,
  };
}

/** Quy tắc chọn ảnh thí nghiệm thật theo nội dung bài học. */
const PHOTO_RULES: { photoId: string; keywords: string[] }[] = [
  { photoId: "ce01-galilei-roi-tu-do", keywords: ["rơi tự do", "rơi", "chân không"] },
  { photoId: "projectile", keywords: ["ném", "parabol", "tầm bay"] },
  { photoId: "ce02-galilei-mat-nghieng", keywords: ["máng nghiêng", "mặt phẳng nghiêng", "dốc"] },
  { photoId: "circular-motion", keywords: ["tròn đều", "hướng tâm", "quỹ đạo tròn", "chuyển động tròn"] },
  { photoId: "pendulum", keywords: ["con lắc", "dao động điều hòa", "chu kỳ dao động"] },
  { photoId: "newton", keywords: ["newton", "lực và chuyển động", "đệm khí", "quán tính"] },
  { photoId: "ce05-dinh-luat-hooke", keywords: ["hooke", "đàn hồi", "lò xo", "biến dạng"] },
  { photoId: "ce07-newton-con-lac-va-cham", keywords: ["va chạm", "động lượng", "bảo toàn động lượng"] },
  { photoId: "ce31-archimedes-luc-day-noi", keywords: ["ác-si-mét", "acsimet", "lực đẩy", "nổi", "tỉ trọng"] },
  { photoId: "ce32-torricelli-ap-suat-khi-quyen", keywords: ["áp suất khí quyển", "torricelli", "khí áp"] },
  { photoId: "ce06-cavendish-hang-so-hap-dan", keywords: ["hấp dẫn", "cavendish", "trọng trường"] },
  { photoId: "ce14-boyle-mariotte-dang-nhiet", keywords: ["boyle", "đẳng nhiệt", "áp kế", "thủy ngân"] },
  { photoId: "nhiet-hoc", keywords: ["chất khí", "khí lý tưởng", "thể tích khí", "pittông", "piston"] },
  { photoId: "ce08-joule-nhiet-tuong-duong", keywords: ["nhiệt lượng", "joule", "nhiệt dung", "cân bằng nhiệt"] },
  { photoId: "ce13-song-am-cong-huong-kundt", keywords: ["sóng âm", "cộng hưởng âm", "kundt", "ống cộng hưởng"] },
  { photoId: "dien-tu", keywords: ["điện trở", "dòng điện", "ohm", "hiệu điện thế", "công suất điện"] },
  { photoId: "ce15-coulomb-can-xoan-tinh-dien", keywords: ["coulomb", "điện tích", "tĩnh điện"] },
  { photoId: "ce36-tu-dien-phong-nap-rc", keywords: ["tụ điện", "điện dung", "nạp điện"] },
  { photoId: "ce17-oersted-dong-dien-tu-truong", keywords: ["oersted", "từ trường dòng điện", "kim nam châm"] },
  { photoId: "lorentz", keywords: ["lorentz", "hạt mang điện", "electron trong từ trường"] },
  { photoId: "ce19-cam-ung-faraday", keywords: ["cảm ứng", "faraday", "từ thông"] },
  { photoId: "ce20-lenz-chieu-dong-cam-ung", keywords: ["lenz", "chiều dòng điện cảm ứng"] },
  { photoId: "ce39-tu-cam-cuon-day-solenoid", keywords: ["từ trường", "solenoid", "cuộn dây", "từ phổ"] },
  { photoId: "ce29-hieu-ung-hall-ban-dan", keywords: ["hall", "bán dẫn", "điện từ"] },
  { photoId: "ce24-newton-tan-sac-lang-kinh", keywords: ["lăng kính", "tán sắc", "quang phổ"] },
  { photoId: "quang-hoc", keywords: ["thấu kính", "khúc xạ", "phản xạ", "gương", "quang học"] },
  { photoId: "ce40-snell-khuc-xa-phan-xa-toan-phan", keywords: ["phản xạ toàn phần", "khúc xạ ánh sáng", "snell"] },
  { photoId: "ce09-giao-thoa-khe-young", keywords: ["giao thoa ánh sáng", "khe young", "hai khe"] },
  { photoId: "water-interference", keywords: ["giao thoa", "hai nguồn kết hợp", "sóng nước", "ripple"] },
  { photoId: "ripple-diffraction", keywords: ["nhiễu xạ", "sóng phẳng", "vật cản"] },
  { photoId: "standing-wave", keywords: ["sóng dừng", "bụng sóng", "nút sóng"] },
  { photoId: "ce10-song-dung-tren-day", keywords: ["sóng trên dây", "dây đàn hồi", "melde"] },
  { photoId: "ce35-huygens-ong-am-cong-huong", keywords: ["âm thoa", "tần số âm", "nguồn âm"] },
  { photoId: "ce12-doppler-hieu-ung-song", keywords: ["doppler", "hiệu ứng sóng", "máy bay siêu thanh"] },
  { photoId: "ce27-quang-pho-vach-hydro-bohr", keywords: ["quang phổ vạch", "hydro", "balmer", "bohr"] },
  { photoId: "ce25-hieu-ung-quang-dien", keywords: ["quang điện", "photon", "lượng tử ánh sáng"] },
  { photoId: "ce26-rutherford-tan-xa-hat-alpha", keywords: ["rutherford", "hạt alpha", "tán xạ"] },
  { photoId: "ce30-chu-ky-phong-xa-ban-ra", keywords: ["phóng xạ", "bán rã", "geiger", "hạt nhân"] },
  { photoId: "ce41-compton-tan-xa-photon", keywords: ["compton", "tán xạ photon"] },
  { photoId: "ce22-millikan-giot-dau-dien-tich", keywords: ["millikan", "giọt dầu", "điện tích nguyên tố"] },
  { photoId: "ce21-thomson-e-tren-m", keywords: ["thomson", "tỉ số e/m", "tia điện tử"] },
  { photoId: "ce28-malus-phan-cuc-anh-sang", keywords: ["phân cực", "malus"] },
  { photoId: "ce33-chladni-hoa-van-song-dung-2d", keywords: ["chladni", "sóng dừng hai chiều", "hoa văn"] },
  { photoId: "ce42-michelson-morley-giao-thoa", keywords: ["michelson", "giao thoa kế", "tương đối"] },
  { photoId: "ce11-foucault-con-lac-trai-dat", keywords: ["foucault", "trái đất quay"] },
  { photoId: "ce03-con-lac-don-chu-ky", keywords: ["đo chu kỳ", "đồng hồ", "thời gian"] },
  { photoId: "ce16-dinh-luat-ohm", keywords: ["đo điện", "vạn năng", "ampe kế", "vôn kế"] },
  { photoId: "ce18-ampere-tuong-tac-hai-dong-dien", keywords: ["ampe", "tương tác hai dòng điện"] },
  { photoId: "ce23-wheatstone-cau-do-dien-tro", keywords: ["wheatstone", "cầu đo", "điện trở suất"] },
  { photoId: "ce37-kirchhoff-mach-phan-nhanh", keywords: ["kirchhoff", "mạch phân nhánh"] },
  { photoId: "ce38-lorentz-quy-dao-tron-tu-truong", keywords: ["quỹ đạo tròn", "từ trường đều"] },
  { photoId: "ce34-mach-song-xung-kich", keywords: ["sóng xung kích", "mach"] },
];

/**
 * Bể ảnh dụng cụ thật dự phòng cho từng lĩnh vực, xếp sau các ảnh khớp từ khóa
 * chuyên biệt để vẫn đúng lĩnh vực mà không dồn cả thư viện vào một ảnh.
 */
const TOPIC_PHOTO_POOLS: Record<TopicId, string[]> = {
  "co-hoc": [
    "co-hoc",
    "ce01-galilei-roi-tu-do",
    "ce02-galilei-mat-nghieng",
    "ce03-con-lac-don-chu-ky",
    "ce04-atwood-dinh-luat-2-newton",
    "ce05-dinh-luat-hooke",
    "ce06-cavendish-hang-so-hap-dan",
    "ce07-newton-con-lac-va-cham",
    "ce11-foucault-con-lac-trai-dat",
    "ce31-archimedes-luc-day-noi",
    "ce32-torricelli-ap-suat-khi-quyen",
    "circular-motion",
  ],
  "nhiet-hoc": [
    "nhiet-hoc",
    "ce08-joule-nhiet-tuong-duong",
    "ce14-boyle-mariotte-dang-nhiet",
    "ce32-torricelli-ap-suat-khi-quyen",
  ],
  "dien-hoc": [
    "dien-tu",
    "ce15-coulomb-can-xoan-tinh-dien",
    "ce16-dinh-luat-ohm",
    "ce17-oersted-dong-dien-tu-truong",
    "ce18-ampere-tuong-tac-hai-dong-dien",
    "ce19-cam-ung-faraday",
    "ce20-lenz-chieu-dong-cam-ung",
    "ce21-thomson-e-tren-m",
    "ce22-millikan-giot-dau-dien-tich",
    "ce23-wheatstone-cau-do-dien-tro",
    "ce29-hieu-ung-hall-ban-dan",
    "ce36-tu-dien-phong-nap-rc",
    "ce37-kirchhoff-mach-phan-nhanh",
    "ce38-lorentz-quy-dao-tron-tu-truong",
    "ce39-tu-cam-cuon-day-solenoid",
  ],
  "quang-hoc": [
    "quang-hoc",
    "ce09-giao-thoa-khe-young",
    "ce24-newton-tan-sac-lang-kinh",
    "ce25-hieu-ung-quang-dien",
    "ce27-quang-pho-vach-hydro-bohr",
    "ce28-malus-phan-cuc-anh-sang",
    "ce40-snell-khuc-xa-phan-xa-toan-phan",
    "ce41-compton-tan-xa-photon",
  ],
  song: [
    "dao-dong-song",
    "water-interference",
    "standing-wave",
    "ripple-diffraction",
    "ce10-song-dung-tren-day",
    "ce12-doppler-hieu-ung-song",
    "ce13-song-am-cong-huong-kundt",
    "ce33-chladni-hoa-van-song-dung-2d",
    "ce34-mach-song-xung-kich",
    "ce35-huygens-ong-am-cong-huong",
  ],
  "hien-dai": [
    "ce21-thomson-e-tren-m",
    "ce25-hieu-ung-quang-dien",
    "ce26-rutherford-tan-xa-hat-alpha",
    "ce27-quang-pho-vach-hydro-bohr",
    "ce28-malus-phan-cuc-anh-sang",
    "ce30-chu-ky-phong-xa-ban-ra",
    "ce41-compton-tan-xa-photon",
    "ce42-michelson-morley-giao-thoa",
  ],
};

/**
 * Ảnh minh họa cho một bài học: ưu tiên ảnh chụp thí nghiệm thật khớp nội dung,
 * sau đó tới bể ảnh dụng cụ đúng lĩnh vực. Toàn bộ thư viện được chia ảnh cân bằng
 * (mỗi ảnh tối đa MAX_PHOTO_REUSE bài) để không một ảnh nào phủ kín hàng trăm bài.
 */
const MAX_PHOTO_REUSE = 24;

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function orderedCandidates(lesson: LessonMeta): string[] {
  const hay = normalizeVi(`${lesson.name} ${lesson.topic} ${lesson.lesson} ${lesson.part}`);
  const topic = getLessonTopic(lesson);
  const scored: { photoId: string; score: number }[] = [];

  for (const rule of PHOTO_RULES) {
    let score = 0;
    for (const keyword of rule.keywords) {
      const hits = countKeywordHits(hay, keyword);
      if (hits > 0) score += hits * (keyword.length >= 8 ? 2 : 1);
    }
    if (score > 0) scored.push({ photoId: rule.photoId, score });
  }

  scored.sort((a, b) => b.score - a.score || a.photoId.localeCompare(b.photoId));
  const result: string[] = [];
  const seen = new Set<string>();
  const push = (photoId: string) => {
    if (seen.has(photoId)) return;
    seen.add(photoId);
    result.push(photoId);
  };

  for (const item of scored) push(item.photoId);
  for (const photoId of TOPIC_PHOTO_POOLS[topic.id]) push(photoId);
  return result;
}

let lessonVisualAssignments: Map<string, string> | null = null;

function buildLessonVisualAssignments(): Map<string, string> {
  const lessons = Object.values(curriculum.lessons).sort((a, b) =>
    a.fullPath.localeCompare(b.fullPath),
  );
  const usage = new Map<string, number>();
  const assignments = new Map<string, string>();

  for (const lesson of lessons) {
    const candidates = orderedCandidates(lesson);
    if (candidates.length === 0) continue;

    // Chọn ảnh ít được dùng nhất trong nhóm ứng viên để cả thư viện trải đều ảnh;
    // khóa băm của đường dẫn bài giúp kết quả ổn định giữa các lần render.
    const chosen = [...candidates].sort((a, b) => {
      const usageDiff = (usage.get(a) ?? 0) - (usage.get(b) ?? 0);
      if (usageDiff !== 0) return usageDiff;
      return hashString(`${lesson.fullPath}:${a}`) - hashString(`${lesson.fullPath}:${b}`);
    })[0];

    if (chosen) {
      assignments.set(lesson.fullPath, chosen);
      usage.set(chosen, (usage.get(chosen) ?? 0) + 1);
    }
  }

  return assignments;
}

export function getLessonVisual(lesson: LessonMeta): VisualAsset {
  if (!lessonVisualAssignments) {
    lessonVisualAssignments = buildLessonVisualAssignments();
  }

  const assigned = lessonVisualAssignments.get(lesson.fullPath);
  const photo = assigned ? fromPhoto(assigned) : null;
  if (photo) return photo;

  return fromTopic(getLessonTopic(lesson));
}

export function getTopicVisual(topic: PhysicsTopic): VisualAsset {
  return fromTopic(topic);
}

/** Danh sách ảnh thật dùng cho dải thư viện ảnh nghiệm. */
export function getFeaturedPhotoVisuals(ids: string[]): VisualAsset[] {
  return ids
    .map((id) => fromPhoto(id))
    .filter((visual): visual is VisualAsset => visual !== null);
}

export const ALL_REAL_PHOTO_IDS = Object.keys(EXPERIMENT_PHOTOS);
