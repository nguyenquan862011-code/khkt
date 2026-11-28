import { Moon } from "lucide-react";

interface ThemeToggleProps {
  className?: string;
  variant?: "header" | "floating" | "inline";
}

/**
 * The site now uses a single dark-emerald laboratory theme (reference dashboard).
 * The control remains in the header for visual balance, but the theme is fixed
 * so contrast tokens can never fall back to the old light palette.
 */
export function ThemeToggle({ className = "", variant = "header" }: ThemeToggleProps) {
  const base =
    variant === "floating"
      ? "fixed bottom-4 right-4 z-40 size-11 shadow-lg"
      : variant === "inline"
        ? "size-9"
        : "size-9";

  return (
    <button
      type="button"
      aria-label="Giao diện tối của phòng thí nghiệm"
      title="Giao diện tối — Phòng thí nghiệm Vật lý số"
      className={`${base} flex items-center justify-center rounded-full border border-[#1c3a2b] bg-[#0b2117] text-[#b9f24a] ${className}`}
    >
      <Moon className="size-4" />
    </button>
  );
}
