import React from "react";

export type ChipVariant = "neutral" | "primary" | "error" | "outline";

interface ChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: ChipVariant;
  shape?: "pill" | "tag";
}

const CHIP_CLASSES: Record<ChipVariant, string> = {
  neutral: "bg-[#F6F7F9] text-[#18181B] border border-[#E4E6EB]",
  primary: "bg-[#EBF4FB] text-[#00528C] border border-[#0066AE]/25",
  error: "bg-[#FEF2F1] text-[#B42318] border border-[#D04437]/35",
  outline: "bg-[#FFFFFF] text-[#18181B] border border-[#CFD4DC]",
};

export function Chip({
  variant = "neutral",
  shape = "tag",
  className = "",
  children,
  ...props
}: ChipProps) {
  const radiusClass = shape === "tag" ? "rounded-[4px]" : "rounded-[6px]";

  return (
    <span
      className={`label-sm inline-flex items-center gap-1.5 ${radiusClass} px-[10px] py-[4px] whitespace-nowrap ${CHIP_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
