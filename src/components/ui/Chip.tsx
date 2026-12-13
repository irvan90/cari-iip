import React from "react";

export type ChipVariant = "neutral" | "primary" | "error" | "outline";

interface ChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: ChipVariant;
  shape?: "pill" | "tag";
}

const CHIP_CLASSES: Record<ChipVariant, string> = {
  neutral: "bg-[#F7F8FA] text-[#292A2E] border border-[#E5E7EB]",
  primary: "bg-[#EDF4FF] text-[#1559BC] border border-[#1868DB]/25",
  error: "bg-[#FEF2F1] text-[#B42318] border border-[#D04437]/35",
  outline: "bg-[#FFFFFF] text-[#292A2E] border border-[#D1D5DB]",
};

export function Chip({
  variant = "neutral",
  shape = "pill",
  className = "",
  children,
  ...props
}: ChipProps) {
  const radiusClass = shape === "tag" ? "rounded-[6px]" : "rounded-full";

  return (
    <span
      className={`label-sm inline-flex items-center gap-1.5 ${radiusClass} px-[10px] py-[4px] whitespace-nowrap ${CHIP_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
