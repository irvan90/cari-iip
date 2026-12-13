import React from "react";

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export function Input({ className = "", ...props }: InputProps) {
  return (
    <input
      className={`body-sm h-11 sm:h-10 w-full rounded-[8px] border border-[#D1D5DB] bg-[#FFFFFF] px-[12px] py-[10px] text-[#292A2E] placeholder:text-[#666870] hover:border-[#9CA3AF] focus-visible:border-[#1868DB] focus-visible:ring-2 focus-visible:ring-[#1868DB]/25 focus-visible:outline-none disabled:bg-[#F7F8FA] disabled:text-[#575962] ${className}`}
      {...props}
    />
  );
}

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

export function Select({ className = "", children, ...props }: SelectProps) {
  return (
    <select
      className={`body-sm h-11 sm:h-10 w-full rounded-[8px] border border-[#D1D5DB] bg-[#FFFFFF] px-[12px] text-[#292A2E] hover:border-[#9CA3AF] focus-visible:border-[#1868DB] focus-visible:ring-2 focus-visible:ring-[#1868DB]/25 focus-visible:outline-none disabled:bg-[#F7F8FA] disabled:text-[#575962] ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}
