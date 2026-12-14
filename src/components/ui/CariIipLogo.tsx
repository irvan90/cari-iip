import React from "react";

interface CariIipLogoProps {
  compact?: boolean;
  showSubtitle?: boolean;
}

export function CariIipLogo({
  compact = false,
  showSubtitle = true,
}: CariIipLogoProps) {
  return (
    <div className={`flex items-center select-none ${compact ? "gap-2" : "gap-2.5"}`}>
      <svg
        width={compact ? 30 : 34}
        height={compact ? 30 : 34}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="CARI by IIP Icon"
        className="shrink-0"
      >
        <rect x="2" y="2" width="44" height="44" rx="10" fill="#0066AE" />
        <circle
          cx="21.5"
          cy="21.5"
          r="9.25"
          stroke="#FFFFFF"
          strokeWidth="3.75"
          fill="none"
        />
        <circle cx="21.5" cy="21.5" r="2.5" fill="#FFFFFF" />
        <path
          d="M28.5 28.5L36 36"
          stroke="#FFFFFF"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>

      <div className="flex flex-col leading-none">
        <span className="flex items-baseline gap-1.5 whitespace-nowrap">
          <span
            className="font-bold tracking-[-0.03em] text-[#18181B]"
            style={{
              fontFamily: "var(--font-display)",
              fontSize: compact ? "17px" : "19px",
              lineHeight: "22px",
            }}
          >
            CARI
          </span>
          <span className="text-[12px] font-medium text-[#52525B]">
            by <span className="font-semibold text-[#0066AE]">IIP</span>
          </span>
        </span>
        {!compact && showSubtitle && (
          <span className="hidden whitespace-nowrap text-[11.5px] leading-[16px] text-[#65656F] xl:block">
            Enterprise Knowledge Portal
          </span>
        )}
      </div>
    </div>
  );
}
