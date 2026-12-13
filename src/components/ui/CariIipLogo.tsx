import React from "react";

interface CariIipLogoProps {
  compact?: boolean;
}

export function CariIipLogo({ compact = false }: CariIipLogoProps) {
  return (
    <div className="flex items-center gap-3 select-none">
      <svg
        width={compact ? 32 : 36}
        height={compact ? 32 : 36}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="CARI·IIP Icon"
        className="shrink-0"
      >
        <rect
          x="1"
          y="1"
          width="46"
          height="46"
          rx="11"
          fill="#F7F8FA"
          stroke="#E5E7EB"
          strokeWidth="1.5"
        />
        <path
          d="M21 11.5H29.2L34.5 16.8V29.5C34.5 30.8807 33.3807 32 32 32H21C19.6193 32 18.5 30.8807 18.5 29.5V14C18.5 12.6193 19.6193 11.5 21 11.5Z"
          stroke="#292A2E"
          strokeWidth="2.2"
          strokeLinejoin="round"
          fill="#FFFFFF"
        />
        <path
          d="M29 11.5V17H34.5"
          stroke="#292A2E"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x="21.5"
          y="16.5"
          width="10.5"
          height="17"
          rx="2.5"
          fill="#FFFFFF"
          stroke="#292A2E"
          strokeWidth="2.2"
        />
        <circle
          cx="20"
          cy="23"
          r="8.5"
          stroke="#1868DB"
          strokeWidth="3.2"
          fill="none"
        />
        <path
          d="M26.5 29.5L33.5 36.5"
          stroke="#1868DB"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
      </svg>

      <div className="flex flex-col leading-none">
        <span
          className="font-semibold tracking-[-0.2px] text-[#292A2E]"
          style={{
            fontFamily:
              '"Charlie Display", var(--font-display), "Plus Jakarta Sans", "Inter", system-ui, sans-serif',
            fontSize: compact ? "18px" : "20px",
            lineHeight: "24px",
          }}
        >
          CARI<span className="text-[#1868DB]">·</span>IIP
        </span>
        {!compact && (
          <span className="caption hidden md:block text-[#292A2E]/70">
            Internal Information Portal
          </span>
        )}
      </div>
    </div>
  );
}
