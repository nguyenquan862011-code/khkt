import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Logo } from "@/components/logo";
import {
  ArrowUpRight,
  FlaskConical,
  BookOpen,
  Compass,
  Sliders,
  Calculator,
  Mail,
  Copy,
  Check,
  Award,
  ListChecks,
  FolderOpen,
  ShieldCheck,
} from "lucide-react";
import { APP_CONFIG } from "@/lib/config";

const DISCOVER_LINKS = [
  { to: "/mo-phong", label: "Phòng Lab 777 bài", icon: FlaskConical },
  { to: "/bai-hoc", label: "Thư viện bài học", icon: BookOpen },
  { to: "/luyen-tap", label: "Luyện tập theo chủ đề", icon: ListChecks },
  { to: "/thanh-tich", label: "Thành tích & tiến độ", icon: Award },
] as const;

const RESOURCE_LINKS = [
  { to: "/thi-nghiem-kinh-dien", label: "Thí nghiệm kinh điển", icon: Compass },
  { to: "/thiet-ke-thi-nghiem", label: "Thiết kế thí nghiệm & sai số", icon: Sliders },
  { to: "/cong-thuc", label: "Sổ tay công thức", icon: Calculator },
  { to: "/tai-lieu", label: "Kho tài liệu", icon: FolderOpen },
] as const;

export function Footer() {
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(APP_CONFIG.feedbackEmail);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2500);
    } catch {
      // Trình duyệt không cho phép clipboard — bỏ qua.
    }
  };

  return (
    <footer className="mt-auto bg-[#07211b] text-[#eaf7f1]">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
          <div className="space-y-4 md:col-span-4">
            <Link to="/" className="inline-block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7ee0c0]">
              <Logo size="md" showTagline />
            </Link>
            <p className="max-w-md text-xs leading-relaxed text-[#c8ded5]">
              TAMGIANG PHYSICS — phòng thí nghiệm Vật lý số của Trường THPT Tam Giang. Dụng cụ thật,
              ảnh thực nghiệm và mô phỏng tương tác đặt cạnh nhau để học Vật lý bằng quan sát.
            </p>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-1 text-[11px] font-medium text-[#7ee0c0]">
              <span>{APP_CONFIG.totalLessons} bài học</span>
              <span aria-hidden="true" className="text-white/25">·</span>
              <span>6 chuyên đề Vật lý</span>
              <span aria-hidden="true" className="text-white/25">·</span>
              <span>Truy cập mở</span>
            </div>
          </div>

          <div className="space-y-3 md:col-span-3">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7ee0c0]">
              Khám phá
            </h4>
            <ul className="space-y-2.5 text-xs text-[#c8ded5]">
              {DISCOVER_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <Link to={item.to} className="inline-flex items-center gap-2 transition-colors hover:text-[#c9f17c]">
                      <Icon className="size-3.5 shrink-0 text-[#47b497]" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="space-y-3 md:col-span-3">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7ee0c0]">
              Học liệu
            </h4>
            <ul className="space-y-2.5 text-xs text-[#c8ded5]">
              {RESOURCE_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <Link to={item.to} className="inline-flex items-center gap-2 transition-colors hover:text-[#c9f17c]">
                      <Icon className="size-3.5 shrink-0 text-[#47b497]" />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
              <li>
                <Link to="/tai-khoan" className="inline-flex items-center gap-2 transition-colors hover:text-[#c9f17c]">
                  <ShieldCheck className="size-3.5 shrink-0 text-[#47b497]" />
                  <span>Tài khoản học sinh</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 md:col-span-2">
            <h4 className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7ee0c0]">
              Liên hệ
            </h4>
            <p className="text-xs leading-relaxed text-[#c8ded5]">
              Tổ Vật lý · Trường THPT Tam Giang
            </p>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] text-[#eaf7f1] transition-colors hover:bg-white/10"
            >
              {copiedEmail ? <Check className="size-3 text-[#c9f17c]" /> : <Copy className="size-3" />}
              <span>{copiedEmail ? "Đã sao chép" : "Chép email góp ý"}</span>
            </button>
            <a
              href={`mailto:${APP_CONFIG.feedbackEmail}`}
              className="inline-flex items-center gap-1.5 text-[11px] text-[#7ee0c0] hover:text-[#c9f17c]"
            >
              <Mail className="size-3" />
              <span className="break-all">{APP_CONFIG.feedbackEmail}</span>
            </a>
            <Link
              to="/nguon-ban-quyen"
              className="inline-flex items-center gap-1 text-[11px] text-[#c8ded5] hover:text-[#c9f17c]"
            >
              Nguồn ảnh & bản quyền
              <ArrowUpRight className="size-3" />
            </Link>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-[11px] text-[#a3c2b7] sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {APP_CONFIG.copyrightYear} Trường THPT Tam Giang · Thiết kế và phát triển bởi{" "}
            {APP_CONFIG.authorCredit}
          </p>
          <p className="font-mono">Made for observation · measurement · discovery</p>
        </div>
      </div>
    </footer>
  );
}
