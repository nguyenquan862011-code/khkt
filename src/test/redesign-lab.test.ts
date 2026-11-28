import { describe, expect, it } from "vitest";
import fs from "fs";
import path from "path";

import { PHYSICS_TOPICS } from "@/data/topics";
import { EXPERIMENT_GUIDES } from "@/data/experiment-guides";
import { ALL_CLASSIC_EXPERIMENTS } from "@/data/classic-experiments";
import { curriculum } from "@/data/curriculum";
import { getLessonVisual } from "@/data/visuals";
import { countLessonsByTopic } from "@/data/topics";

const src = (relative: string) => path.resolve(__dirname, "..", relative);
const publicFile = (url: string) => path.resolve(__dirname, "../../public", url.replace(/^\//, ""));

describe("Thiết kế lại giao diện phòng thí nghiệm số", () => {
  it("có đủ 6 chuyên đề, mỗi chuyên đề một ảnh riêng với WebP/AVIF", () => {
    expect(PHYSICS_TOPICS).toHaveLength(6);
    const ids = new Set<string>();
    for (const topic of PHYSICS_TOPICS) {
      expect(topic.image).toMatch(/^\/images\/topics\/[a-z-]+\.jpg$/);
      expect(ids.has(topic.image)).toBe(false);
      ids.add(topic.image);

      const jpg = publicFile(topic.image);
      expect(fs.existsSync(jpg), `Thiếu ảnh ${topic.image}`).toBe(true);
      expect(fs.existsSync(jpg.replace(/\.jpg$/, ".webp"))).toBe(true);
      expect(fs.existsSync(jpg.replace(/\.jpg$/, ".avif"))).toBe(true);
    }
  });

  it("điều hướng chính gồm 6 mục và không còn mục Thử thách VDC", () => {
    const header = fs.readFileSync(src("components/site-header.tsx"), "utf-8");
    for (const label of ["Trang chủ", "Phòng Lab", "Bài học", "Luyện tập", "Thành tích", "Tài liệu"]) {
      expect(header).toContain(label);
    }
    expect(header).not.toMatch(/vdc/i);

    const routeTree = fs.readFileSync(src("routeTree.gen.ts"), "utf-8");
    expect(routeTree).toContain("'/bai-hoc'");
    expect(routeTree).toContain("'/thanh-tich'");
    expect(routeTree).not.toContain("'/vdc'");
    expect(fs.existsSync(src("routes/vdc.tsx"))).toBe(false);
  });

  it("mỗi thí nghiệm kinh điển có hướng dẫn đầy đủ và ảnh riêng", () => {
    const photos = fs.readFileSync(src("data/experiment-photos.ts"), "utf-8");

    for (const experiment of ALL_CLASSIC_EXPERIMENTS) {
      const guide = EXPERIMENT_GUIDES[experiment.id];
      if (!guide) throw new Error(`Thiếu hướng dẫn cho ${experiment.code}`);
      expect(guide.objective.length).toBeGreaterThan(20);
      expect(guide.theory.length).toBeGreaterThan(20);
      expect(guide.apparatus.length).toBeGreaterThan(0);
      expect(guide.setup.length).toBeGreaterThan(0);
      expect(guide.observations.length).toBeGreaterThan(0);
      expect(guide.applications.length).toBeGreaterThan(0);
      expect(photos).toContain(experiment.id);
    }
  });

  it("ảnh thí nghiệm & ảnh chủ đề đều có biến thể WebP và AVIF", () => {
    const hero = publicFile("/images/site/hero-lab.jpg");
    for (const file of [hero, hero.replace(/\.jpg$/, ".webp"), hero.replace(/\.jpg$/, ".avif")]) {
      expect(fs.existsSync(file), `Thiếu ${file}`).toBe(true);
    }

    const smartImage = fs.readFileSync(src("components/smart-image.tsx"), "utf-8");
    expect(smartImage).toContain('type="image/avif"');
    expect(smartImage).toContain('type="image/webp"');
    expect(smartImage).toContain("loading=");
  });

  it("trang thí nghiệm kinh điển có bảng số liệu, đồ thị và liên kết sâu ?exp=", () => {
    const page = fs.readFileSync(src("routes/thi-nghiem-kinh-dien.tsx"), "utf-8");
    expect(page).toContain("getExperimentGuide");
    expect(page).toContain("LineChart");
    expect(page).toContain("URLSearchParams(window.location.search)");
  });

  it("mọi bài học đều có ảnh đúng lĩnh vực, không dồn vào một ảnh duy nhất", () => {
    const lessons = Object.values(curriculum.lessons);
    expect(lessons).toHaveLength(777);

    const counts = countLessonsByTopic(lessons);
    const totalByTopic = Object.values(counts).reduce((sum, value) => sum + value, 0);
    expect(totalByTopic).toBe(777);

    const usage = new Map<string, number>();
    for (const lesson of lessons) {
      const visual = getLessonVisual(lesson);
      const jpg = publicFile(visual.src);
      expect(fs.existsSync(jpg), `Thiếu ảnh cho ${lesson.fullPath}`).toBe(true);
      expect(fs.existsSync(jpg.replace(/\.jpg$/, ".webp"))).toBe(true);
      expect(fs.existsSync(jpg.replace(/\.jpg$/, ".avif"))).toBe(true);
      usage.set(visual.src, (usage.get(visual.src) ?? 0) + 1);
    }

    expect(usage.size).toBeGreaterThanOrEqual(40);
    expect(Math.max(...usage.values())).toBeLessThanOrEqual(60);
  });
});
