interface LogoProps {
  size?: number;
  iconSize?: number;
  showWordmark?: boolean;
}

export function Logo({ size = 44, iconSize = 30, showWordmark = true }: LogoProps) {
  return (
    <div className="flex items-center gap-3">
      <div
        className="flex flex-shrink-0 items-center justify-center border-2 border-foreground"
        style={{ width: size, height: size }}
      >
        <svg
          viewBox="0 0 64 64"
          width={iconSize}
          height={iconSize}
          fill="none"
          stroke="var(--color-text)"
          strokeWidth={3}
        >
          <circle cx="32" cy="38" r="20" />
          <circle cx="19" cy="15" r="7" />
          <circle cx="46" cy="14" r="9" />
          <circle cx="46" cy="14" r="4" />
          <circle cx="25" cy="35" r="2.4" fill="var(--color-text)" />
          <circle cx="39" cy="35" r="2.4" fill="var(--color-text)" />
          <path
            d="M22 46 L28 43 L32 46 L36 43 L42 46"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {showWordmark && <div className="text-[22px] font-heading font-black">KF</div>}
    </div>
  );
}
