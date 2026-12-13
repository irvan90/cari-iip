import React from "react";

export type ButtonVariant = "primary" | "secondary" | "tertiary" | "danger";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "default" | "compact";
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#1868DB] text-[#FFFFFF] border border-transparent hover:bg-[#1559BC] active:bg-[#124CA3] disabled:bg-[#E5E7EB] disabled:text-[#575962] disabled:border-[#E5E7EB]",
  secondary:
    "bg-transparent text-[#1868DB] border border-[#1868DB] hover:bg-[#EDF4FF] active:bg-[#DCE9FC] disabled:bg-[#F7F8FA] disabled:text-[#666870] disabled:border-[#D1D5DB]",
  tertiary:
    "bg-transparent text-[#292A2E] hover:bg-[#F7F8FA] active:bg-[#ECEEF2] disabled:bg-[#F7F8FA] disabled:text-[#666870]",
  danger:
    "bg-[#D04437] text-[#FFFFFF] border border-transparent hover:bg-[#B8382C] active:bg-[#9E2E24] disabled:bg-[#E5E7EB] disabled:text-[#575962] disabled:border-[#E5E7EB]",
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
  const sizeClass =
    size === "compact"
      ? "min-h-[40px] sm:min-h-[34px] px-3.5 py-1.5 text-[13px]"
      : "h-11 sm:h-10 px-[22px] sm:px-[26px] py-[10px]";

  const tertiaryBorderClass =
    variant === "tertiary" && !/\bborder-/.test(className)
      ? "border border-transparent"
      : "";

  return (
    <button
      type={type}
      disabled={disabled}
      className={`label-md inline-flex items-center justify-center gap-2 rounded-full transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap ${VARIANT_CLASSES[variant]} ${tertiaryBorderClass} ${sizeClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
