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
  Award,
  Sliders,
  Calculator,
  Search,
  BookMarked,
  ListChecks,
  Home,
  FlaskConical,
  FolderOpen,
  ChevronRight,
} from "lucide-react";

interface SiteHeaderProps {
  currentPath?: string;
}

const PRIMARY_NAV = [
  { href: "/", label: "Trang chủ", icon: Home },
  { href: "/mo-phong", label: "Phòng Lab", icon: FlaskConical },
  { href: "/bai-hoc", label: "Bài học", icon: BookOpen },
  { href: "/luyen-tap", label: "Luyện tập", icon: ListChecks },
  { href: "/thanh-tich", label: "Thành tích", icon: Award },
  { href: "/tai-lieu", label: "Tài liệu", icon: FolderOpen },
] as const;

const SECONDARY_NAV = [
  { href: "/thi-nghiem-kinh-dien", label: "Thí nghiệm kinh điển", icon: Compass },
  { href: "/thiet-ke-thi-nghiem", label: "Thiết kế thí nghiệm", icon: Sliders },
  { href: "/cong-thuc", label: "Sổ tay công thức", icon: Calculator },
] as const;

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

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [routerPath]);

  const isActive = (href: string) =>
    href === "/" ? activePath === "/" : activePath === href || activePath.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-header-bg text-foreground backdrop-blur-xl">
      {/* Thin lab status strip */}
      <div className="hidden border-b border-border/60 bg-secondary/60 text-[11px] text-muted-foreground lg:block">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <p className="flex items-center gap-2 font-mono tracking-wide">
            <span className="inline-flex size-1.5 rounded-full bg-[#17a67e]" aria-hidden="true" />
            PHÒNG THÍ NGHIỆM VẬT LÝ SỐ · TRƯỜNG THPT TAM GIANG
          </p>
          <div className="flex items-center gap-4">
            <span className="hidden xl:inline">Mở cửa tự do — không cần đăng nhập</span>
            <nav aria-label="Liên kết phụ" className="flex items-center gap-3">
              {SECONDARY_NAV.slice(0, 2).map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  className="transition-colors hover:text-primary"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex min-w-0 items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          title="Trường THPT Tam Giang — Về trang chủ"
        >
          <Logo size="md" showTagline />
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Điều hướng chính">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                to={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-medium transition-colors ${
                  active
                    ? "bg-primary/10 font-semibold text-primary"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <Icon className="size-3.5 opacity-80" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            title="Tìm kiếm nhanh toàn hệ thống (Ctrl+K)"
            aria-label="Tìm kiếm nhanh toàn hệ thống"
          >
            <Search className="size-3.5" />
            <span className="hidden xl:inline">Tìm kiếm</span>
            <kbd className="ml-1 hidden rounded border border-border bg-secondary px-1 py-0.5 font-mono text-[9px] text-muted-foreground xl:inline">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setNotesOpen(true)}
            className="hidden h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-medium text-primary transition-colors hover:border-primary/40 sm:flex"
            title="Mở Số tay Tiến độ & Ghi chú"
            aria-label="Mở Sổ tay Tiến độ"
          >
            <BookMarked className="size-3.5" />
            <span className="hidden xl:inline">Sổ tay</span>
          </button>

          <AudioController />
          <ThemeToggle />
          <AccountButton active={isActive("/tai-khoan")} />

          <Link
            to="/mo-phong"
            className="group hidden items-center gap-1.5 rounded-full bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:shadow-md lg:inline-flex"
          >
            <FlaskConical className="size-3.5" />
            <span>Vào phòng Lab</span>
            <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex size-9 items-center justify-center rounded-full border border-border bg-card text-foreground lg:hidden"
            aria-label={mobileMenuOpen ? "Đóng menu" : "Mở menu chuyển trang"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-border bg-card px-4 pb-5 pt-3 lg:hidden">
          <nav className="grid grid-cols-2 gap-2" aria-label="Điều hướng di động">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium ${
                    active
                      ? "border-primary/40 bg-primary/10 text-primary"
                      : "border-border bg-background text-foreground"
                  }`}
                >
                  <Icon className="size-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-3 grid gap-1 border-t border-border pt-3">
            {SECONDARY_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-between rounded-lg px-2 py-2 text-xs text-muted-foreground hover:bg-secondary"
                >
                  <span className="flex items-center gap-2">
                    <Icon className="size-3.5" />
                    {item.label}
                  </span>
                  <ChevronRight className="size-3.5" />
                </Link>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setNotesOpen(true);
              }}
              className="flex items-center gap-2 rounded-lg px-2 py-2 text-left text-xs text-muted-foreground hover:bg-secondary"
            >
              <BookMarked className="size-3.5" />
              Sổ tay tiến độ & ghi chú
            </button>
          </div>

          <Link
            to="/mo-phong"
            onClick={() => setMobileMenuOpen(false)}
            className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground"
          >
            <FlaskConical className="size-4" />
            Vào phòng thí nghiệm 777 bài
          </Link>
        </div>
      )}

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <StudyAssistantDrawer open={notesOpen} onClose={() => setNotesOpen(false)} />
    </header>
  );
}
