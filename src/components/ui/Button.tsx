import React from "react";

export type ButtonVariant = "primary" | "secondary" | "tertiary" | "danger";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: "default" | "compact";
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#0066AE] text-[#FFFFFF] border border-transparent hover:bg-[#00528C] active:bg-[#004273] disabled:bg-[#E4E6EB] disabled:text-[#52525B] disabled:border-[#E4E6EB]",
  secondary:
    "bg-transparent text-[#0066AE] border border-[#0066AE] hover:bg-[#EBF4FB] active:bg-[#D8EAF8] disabled:bg-[#F6F7F9] disabled:text-[#65656F] disabled:border-[#CFD4DC]",
  tertiary:
    "bg-transparent text-[#18181B] hover:bg-[#F6F7F9] active:bg-[#ECEEF1] disabled:bg-[#F6F7F9] disabled:text-[#65656F]",
  danger:
    "bg-[#D04437] text-[#FFFFFF] border border-transparent hover:bg-[#B8382C] active:bg-[#9E2E24] disabled:bg-[#E4E6EB] disabled:text-[#52525B] disabled:border-[#E4E6EB]",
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
      className={`label-md inline-flex items-center justify-center gap-2 rounded-[6px] tactile-btn cursor-pointer disabled:cursor-not-allowed whitespace-nowrap ${VARIANT_CLASSES[variant]} ${tertiaryBorderClass} ${sizeClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
