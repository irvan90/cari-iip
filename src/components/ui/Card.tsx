import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  muted?: boolean;
}

export function Card({
  muted = false,
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-[8px] border border-[#E5E7EB] p-4 text-[#292A2E] ${
        muted ? "bg-[#F7F8FA]" : "bg-[#FFFFFF]"
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
