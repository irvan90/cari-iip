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
      className={`rounded-[8px] border border-[#E4E6EB] p-4 text-[#18181B] ${
        muted ? "bg-[#F6F7F9]" : "bg-[#FFFFFF]"
      } ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
