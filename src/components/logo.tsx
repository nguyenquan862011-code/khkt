interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  variant?: "full" | "icon" | "compact";
  showTagline?: boolean;
}

export function Logo({
  className = "",
  size = "md",
  variant = "full",
  showTagline = false,
}: LogoProps) {
  const sizeMap = {
    sm: { icon: 30, text: "text-base", sub: "text-[9px]" },
    md: { icon: 36, text: "text-lg", sub: "text-[10px]" },
    lg: { icon: 48, text: "text-2xl", sub: "text-xs" },
    xl: { icon: 60, text: "text-3xl", sub: "text-sm" },
  };

  const currentSize = sizeMap[size];

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Official THPT Tam Giang Emblem Badge */}
      <div className="relative shrink-0 flex items-center justify-center">
        <div
          className="absolute inset-0 -z-10 rounded-full bg-gradient-to-tr from-[#0f7d66]/30 to-[#47b497]/25 blur-[5px]"
          aria-hidden="true"
        />
        <img
          src="/logo-tamgiang.png"
          alt="Logo Trường THPT Tam Giang"
          width={currentSize.icon}
          height={currentSize.icon}
          style={{ width: `${currentSize.icon}px`, height: `${currentSize.icon}px` }}
          className="rounded-full bg-white object-contain ring-1 ring-[#0f7d66]/35 shadow-sm transition-transform duration-300 hover:scale-105"
          loading="eager"
        />
      </div>

      {/* Brand Wordmark */}
      {variant !== "icon" && (
        <div className="flex flex-col leading-none">
          <div
            className={`font-semibold tracking-tight whitespace-nowrap ${currentSize.text} text-inherit`}
          >
            <span>Trường THPT</span>
            <span className="ml-1 font-bold text-[#0f7d66] dark:text-[#32c49f]">Tam Giang</span>
          </div>
          {showTagline ? (
            <span
              className={`mt-1 font-mono uppercase tracking-[0.14em] text-[#0f7d66] dark:text-[#7ee0c0] ${currentSize.sub}`}
            >
              Phòng thí nghiệm Vật lý số
            </span>
          ) : (
            <span className="mt-0.5 whitespace-nowrap text-[10px] font-medium tracking-tight text-muted-foreground">
              Phòng thí nghiệm Vật lý số
            </span>
          )}
        </div>
      )}
    </div>
  );
}
