import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { AudioController } from "@/components/audio-controller";
import { GlobalSearchModal } from "@/components/global-search-modal";
import { StudyAssistantDrawer } from "@/components/study-assistant-drawer";
import { AccountButton } from "@/components/account-button";
import {
  Compass,
  BookOpen,
  ArrowRight,
  Menu,
  X,
  History,
  Sliders,
  Calculator,
  Home,
  Trophy,
  Award,
  Search,
  BookMarked,
  ListChecks,
} from "lucide-react";

interface SiteHeaderProps {
  currentPath?: string;
}

const primaryNav = [
  { href: "/", label: "Trang chủ" },
  { href: "/mo-phong", label: "Phòng Lab" },
  { href: "/thi-nghiem-kinh-dien", label: "Thí nghiệm" },
  { href: "/luyen-tap", label: "Luyện tập" },
  { href: "/cong-thuc", label: "Công thức" },
  { href: "/tai-lieu", label: "Tài liệu" },
];


const mobileNav = [
  { href: "/", label: "Trang chủ", icon: Home },
  { href: "/mo-phong", label: "Phòng Lab mô phỏng", icon: Compass },
  { href: "/thi-nghiem-kinh-dien", label: "Thí nghiệm kinh điển", icon: History },
  { href: "/luyen-tap", label: "Luyện tập", icon: ListChecks },
  { href: "/thiet-ke-thi-nghiem", label: "Thiết kế Lab", icon: Sliders },
  { href: "/cong-thuc", label: "Sổ tay công thức", icon: Calculator },
  { href: "/tai-lieu", label: "Tài liệu", icon: BookOpen },
  { href: "/vdc", label: "Thử thách VDC", icon: Award },
  { href: "/tai-khoan", label: "Tài khoản & tiến độ", icon: Trophy },
];

export function SiteHeader({ currentPath }: SiteHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const routerPath = useRouterState({ select: (s) => s.location.pathname });
  const activePath = currentPath || routerPath;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? activePath === "/" : activePath === href || activePath.startsWith(`${href}/`);

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-[#163224] bg-[#06130e]/92 text-[#eaf7f0] backdrop-blur-xl">
        <div className="flex h-16 items-center gap-3 px-3 sm:px-5 lg:px-6">
          <Link
            to="/"
            className="flex min-w-0 shrink-0 items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ade80] lg:hidden"
            title="Trường THPT Tam Giang — Về trang chủ"
          >
            <Logo size="md" />
          </Link>

          <Link
            to="/"
            className="hidden shrink-0 items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ade80] lg:flex"
            title="Trường THPT Tam Giang — Về trang chủ"
          >
            <Logo size="md" />
          </Link>

          <nav
            className="top-pill ml-2 hidden items-center gap-0.5 rounded-full p-1 xl:flex"
            aria-label="Điều hướng chính"
          >
            {primaryNav.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap ${
                    active
                      ? "bg-[#123c28] text-[#eaffd2] shadow-[inset_0_0_0_1px_rgba(185,242,74,0.28)]"
                      : "text-[#c3d8cd] hover:bg-white/5 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="top-pill flex h-9 items-center gap-2 rounded-full px-3 text-xs text-[#b9cfc3] transition-colors hover:border-[#2b5a41] hover:text-white"
              title="Tìm kiếm toàn hệ thống (Ctrl + K)"
              aria-label="Tìm kiếm toàn hệ thống"
            >
              <Search className="size-4" />
              <span className="hidden xl:inline">Tìm kiếm thí nghiệm, bài học…</span>
              <kbd className="hidden rounded-md border border-[#234634] bg-[#08190f] px-1.5 py-0.5 font-mono text-[10px] text-[#8fae9d] xl:inline">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setNotesOpen(true)}
              className="hidden size-9 items-center justify-center rounded-full border border-[#1c3a2b] bg-[#0b2117] text-[#b9f24a] transition-colors hover:bg-[#123225] sm:flex"
              title="Sổ tay tiến độ & ghi chú"
              aria-label="Mở sổ tay tiến độ"
            >
              <BookMarked className="size-4" />
            </button>

            <span className="hidden sm:flex">
              <AudioController />
            </span>
            <span className="hidden sm:flex">
              <ThemeToggle />
            </span>
            <AccountButton active={activePath === "/tai-khoan"} />

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex size-9 items-center justify-center rounded-full border border-[#1c3a2b] bg-[#0b2117] text-[#eaf7f0] hover:bg-[#123225] xl:hidden"
              aria-label="Mở menu chuyển trang"
            >
              {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[#163224] bg-[#071a11] px-4 py-3 xl:hidden">
            <nav className="grid grid-cols-1 gap-1 sm:grid-cols-2">
              {mobileNav.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium ${
                      active
                        ? "bg-[#123c28] text-[#eaffd2]"
                        : "text-[#c3d8cd] hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <Icon className="size-4 text-[#6fd39a]" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="mt-2 flex items-center gap-2 border-t border-white/10 pt-3 sm:hidden">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setNotesOpen(true);
                }}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#1c3a2b] py-2 text-xs font-semibold text-[#b9f24a]"
              >
                <BookMarked className="size-4" /> Sổ tay tiến độ
              </button>
              <ThemeToggle />
            </div>
            <Link
              to="/mo-phong"
              onClick={() => setMobileMenuOpen(false)}
              className="cta-lime mt-2 flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold"
            >
              Vào phòng Lab 777+ bài <ArrowRight className="size-4" />
            </Link>
          </div>
        )}
      </header>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <StudyAssistantDrawer open={notesOpen} onClose={() => setNotesOpen(false)} />
    </>
  );
}
