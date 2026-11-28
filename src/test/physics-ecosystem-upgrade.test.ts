import { describe, expect, it } from "vitest";
import fs from "fs";
import path from "path";

import { APP_CONFIG } from "@/lib/config";
import { ALL_CLASSIC_EXPERIMENTS, CLASSIC_EXPERIMENTS } from "@/data/classic-experiments";
import { EXPERIMENT_PHOTOS, PHOTO_FALLBACK_TEXT } from "@/data/experiment-photos";
import { getLearningState, updateStudyPreferences } from "@/lib/learning-store";

describe("TamGiang Physics ecosystem upgrade & personalization", () => {
  it("presents the redesigned lab homepage with a photographic hero and no VDC challenge", () => {
    const indexPath = path.resolve(__dirname, "../routes/index.tsx");
    const indexSource = fs.readFileSync(indexPath, "utf-8");

    expect(indexSource).toContain("hero-lab.jpg");
    expect(indexSource).toContain("Quan sát. Đo đạc.");
    expect(indexSource).toContain("Hiểu bản chất.");
    expect(indexSource).toContain("Vào phòng thí nghiệm");
    expect(indexSource).toContain("PHYSICS_TOPICS");
    expect(indexSource).not.toContain("/vdc");
    expect(indexSource).not.toContain("VDC_PROBLEMS");
    expect(indexSource).not.toContain("#0F2942");
  });

  // Từ khi có tài khoản học sinh: biểu mẫu đăng nhập/đăng ký chỉ nằm trong src/components/account/
  // (trang /tai-khoan). Các trang bài học, thí nghiệm, luyện tập không được chèn biểu mẫu hay chặn khách.
  it("keeps login and signup forms out of public routes and shared components", () => {
    const srcDirs = [
      path.resolve(__dirname, "../routes"),
      path.resolve(__dirname, "../components"),
    ];
    const forbiddenPatterns = [
      /Đăng nhập tài khoản/i,
      /Tạo tài khoản/i,
      /Mật khẩu/i,
      /supabase\.auth/i,
    ];

    for (const dir of srcDirs) {
      for (const file of fs.readdirSync(dir)) {
        if (!file.endsWith(".tsx") && !file.endsWith(".ts")) continue;
        const content = fs.readFileSync(path.join(dir, file), "utf-8");
        for (const pat of forbiddenPatterns) {
          expect(content).not.toMatch(pat);
        }
      }
    }
  });

  it("preserves TamGiang Physics footer credits and contact email", () => {
    const footerPath = path.resolve(__dirname, "../components/footer.tsx");
    const footerSource = fs.readFileSync(footerPath, "utf-8");

    expect(APP_CONFIG.feedbackEmail).toBe("nguyenquan862011@gmail.com");
    expect(APP_CONFIG.authorCredit).toBe("Trần Đình Nguyên Quân");
    expect(footerSource).toContain("APP_CONFIG.feedbackEmail");
    expect(footerSource).toContain("APP_CONFIG.authorCredit");
    expect(footerSource).toContain("Khám phá");
    expect(footerSource).toContain("Học liệu");
  });

  it("has 55 unique local lab photos with explicit credits and clean fallback", () => {
    expect(PHOTO_FALLBACK_TEXT).toBe("Đang cập nhật ảnh thí nghiệm thực tế.");

    const entries = Object.values(EXPERIMENT_PHOTOS);
    expect(entries.length).toBe(55);

    // Zero duplicate src files across different experiments
    const uniqueSrcs = new Set(entries.map((e) => e.src));
    expect(uniqueSrcs.size).toBe(entries.length);

    for (const item of entries) {
      const fileOnDisk = path.resolve(__dirname, "../../public", item.src.replace(/^\//, ""));
      expect(fs.existsSync(fileOnDisk)).toBe(true);
      const stat = fs.statSync(fileOnDisk);
      expect(stat.size).toBeGreaterThan(10_000);
      if (item.kind === "illustration") {
        expect(item.sourceName).toBe("Ảnh dựng minh họa");
        expect(item.author).toBe("TamGiang Physics Lab");
      } else {
        expect(item.sourceUrl).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
      }
      expect(item.license.length).toBeGreaterThan(2);
    }

    // Cả 42 thí nghiệm kinh điển đều có ảnh riêng (CE04 dùng ảnh dựng minh họa có ghi chú rõ ràng).
    const classicWithPhotos = CLASSIC_EXPERIMENTS.filter((e) => Boolean(EXPERIMENT_PHOTOS[e.id]));
    expect(classicWithPhotos.length).toBe(30);

    const allWithPhotos = ALL_CLASSIC_EXPERIMENTS.filter((e) => Boolean(EXPERIMENT_PHOTOS[e.id]));
    expect(allWithPhotos.length).toBe(42);
  });

  it("persists auth-free personalization preferences in local learning store", () => {
    const updated = updateStudyPreferences({
      grade: "Lớp 11",
      focusTopic: "Sóng cơ & Giao thoa",
      level: "nang-cao",
    });

    expect(updated.preferences.grade).toBe("Lớp 11");
    expect(updated.preferences.focusTopic).toBe("Sóng cơ & Giao thoa");
    expect(updated.preferences.level).toBe("nang-cao");
    expect(getLearningState().preferences.grade).toBe("Lớp 11");
  });
});
