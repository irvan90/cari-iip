import React from "react";

export type ButtonVariant = "primary" | "secondary" | "tertiary" | "danger";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "default" | "compact";
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#1868DB] text-[#FFFFFF] hover:bg-[#1559BC] border border-transparent px-[26px] py-[10px]",
  secondary:
    "bg-transparent text-[#1868DB] border border-[#1868DB] hover:bg-[#F7F8FA] px-[26px] py-[10px]",
  tertiary:
    "bg-transparent text-[#292A2E] border border-transparent hover:bg-[#F7F8FA] px-[16px] py-[8px]",
  danger:
    "bg-[#D04437] text-[#FFFFFF] hover:bg-[#B8382C] border border-transparent px-[26px] py-[10px]",
};

export function Button({
  variant = "primary",
  size = "default",
  className = "",
  type = "button",
  disabled,
  children,
  ...props
}: ButtonProps) {
  const heightClass = size === "compact" ? "h-8 px-4 py-1.5 text-[13px]" : "h-10";

  return (
    <button
      type={type}
      disabled={disabled}
      className={`label-md inline-flex items-center justify-center gap-2 rounded-full transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap ${VARIANT_CLASSES[variant]} ${heightClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
