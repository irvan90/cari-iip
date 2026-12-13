import React from "react";

export type ChipVariant = "neutral" | "primary" | "error" | "outline";

interface ChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: ChipVariant;
}

const CHIP_CLASSES: Record<ChipVariant, string> = {
  neutral: "bg-[#F7F8FA] text-[#292A2E] border border-[#E5E7EB]",
  primary: "bg-[#1868DB]/10 text-[#1868DB] border border-[#1868DB]/25",
  error: "bg-[#D04437]/10 text-[#D04437] border border-[#D04437]/30",
  outline: "bg-[#FFFFFF] text-[#292A2E] border border-[#E5E7EB]",
};

export function Chip({
  variant = "neutral",
  className = "",
  children,
  ...props
}: ChipProps) {
  return (
    <span
      className={`label-sm inline-flex items-center gap-1.5 rounded-full px-[10px] py-[4px] whitespace-nowrap ${CHIP_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
