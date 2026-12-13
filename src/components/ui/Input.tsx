import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export function Input({ className = "", ...props }: InputProps) {
  return (
    <input
      className={`body-sm h-10 w-full rounded-[8px] border border-[#E5E7EB] bg-[#FFFFFF] px-[12px] py-[10px] text-[#292A2E] placeholder:text-[#292A2E]/45 focus:border-[#1868DB] focus:outline-none disabled:bg-[#F7F8FA] disabled:text-[#292A2E]/60 ${className}`}
      {...props}
    />
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {}

export function Select({ className = "", children, ...props }: SelectProps) {
  return (
    <select
      className={`body-sm h-10 w-full rounded-[8px] border border-[#E5E7EB] bg-[#FFFFFF] px-[12px] text-[#292A2E] focus:border-[#1868DB] focus:outline-none disabled:bg-[#F7F8FA] ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}
