import { Link, useRouterState } from "@tanstack/react-router";
import { Logo } from "@/components/logo";
import {
  Atom,
  BookOpen,
  FileText,
  FlaskConical,
  Home,
  ListChecks,
  Settings,
  Trophy,
} from "lucide-react";

const railNav = [
  { href: "/", label: "Trang chủ", icon: Home },
  { href: "/mo-phong", label: "Phòng Lab", icon: FlaskConical },
  { href: "/thi-nghiem-kinh-dien", label: "Bài học", icon: BookOpen },
  { href: "/luyen-tap", label: "Luyện tập", icon: ListChecks },
  { href: "/tai-khoan", label: "Thành tích", icon: Trophy },
  { href: "/tai-lieu", label: "Tài liệu", icon: FileText },
  { href: "/nguon-ban-quyen", label: "Cài đặt", icon: Settings },
];

export function AppSidebar() {
  const activePath = useRouterState({ select: (s) => s.location.pathname });
  const isActive = (href: string) =>
    href === "/" ? activePath === "/" : activePath === href || activePath.startsWith(`${href}/`);

  return (
    <aside
      aria-label="Thanh điều hướng chính"
      className="lab-rail fixed inset-y-0 left-0 z-50 hidden w-[5.75rem] flex-col items-center py-4 lg:flex"
    >
      <Link
        to="/"
        title="Trường THPT Tam Giang — Trang chủ"
        className="mb-6 flex flex-col items-center gap-1.5"
      >
        <Logo size="sm" variant="icon" />
        <span className="text-[8px] font-semibold uppercase tracking-[0.14em] text-[#9db6aa]">
          TamGiang
        </span>
      </Link>

      <nav className="flex w-full flex-1 flex-col items-center gap-1.5" aria-label="Liên kết chính">
        {railNav.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              to={item.href}
              data-active={active}
              title={item.label}
              className="flex w-[4.1rem] flex-col items-center gap-1 rounded-2xl border border-transparent px-1 py-2.5 text-[10px] font-medium text-[#a7c2b5] transition-colors hover:bg-white/5 hover:text-white"
            >
              <Icon className="size-[1.15rem]" strokeWidth={1.8} />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="flex flex-col items-center gap-2 pt-3">
        <span className="text-[9px] font-mono uppercase tracking-widest text-[#5f8272]">
          VẬT LÝ 10–12
        </span>
        <span className="flex size-8 items-center justify-center rounded-xl border border-[#1c3a2b] bg-[#0c2418] text-[#b9f24a]">
          <Atom className="size-4" />
        </span>
      </div>
    </aside>
  );
}
