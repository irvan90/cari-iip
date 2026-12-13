"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface FilterDropdownOption {
  value: string;
  label: string;
  badge?: string;
  count?: number;
}

interface FilterDropdownProps {
  ariaLabel: string;
  value: string;
  defaultValue?: string;
  options: FilterDropdownOption[];
  onChange: (value: string) => void;
  icon?: React.ReactNode;
  align?: "left" | "right";
  className?: string;
}

export function FilterDropdown({
  ariaLabel,
  value,
  defaultValue = "all",
  options,
  onChange,
  icon,
  align = "left",
  className = "",
}: FilterDropdownProps) {
  const [open, setOpen] = useState(false);
  const [mobileTop, setMobileTop] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const selectedOption =
    options.find((opt) => opt.value === value) ?? options[0];
  const isFiltered = value !== defaultValue;

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handlePointerDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousedown", handlePointerDown);
    };
  }, [open]);

  const handleToggle = () => {
    if (open) {
      setOpen(false);
      return;
    }

    if (typeof window !== "undefined" && window.innerWidth < 640 && triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const clampedTop = Math.min(
        Math.max(rect.bottom + 6, 60),
        window.innerHeight - 280
      );
      setMobileTop(clampedTop);
    } else {
      setMobileTop(null);
    }
    setOpen(true);
  };

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={`body-sm inline-flex h-10 w-full items-center justify-between gap-2 rounded-[8px] border px-3 text-left transition-colors cursor-pointer ${
          isFiltered
            ? "border-[#1868DB] bg-[#EDF4FF]/65 text-[#1559BC] hover:bg-[#EDF4FF]"
            : "border-[#D1D5DB] bg-[#FFFFFF] text-[#292A2E] hover:border-[#9CA3AF] hover:bg-[#F7F8FA]"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {icon && <span className="shrink-0">{icon}</span>}
          {selectedOption?.badge && (
            <span className="shrink-0 rounded-[4px] border border-[#D1D5DB] bg-[#FFFFFF] px-1.5 py-0 font-mono text-[10px] text-[#575962]">
              {selectedOption.badge}
            </span>
          )}
          <span className="truncate font-medium">
            {selectedOption?.label ?? ""}
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform ${
            open ? "rotate-180" : ""
          } ${isFiltered ? "text-[#1559BC]" : "text-[#575962]"}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          style={mobileTop !== null ? { top: mobileTop } : undefined}
          className={`${
            mobileTop !== null
              ? "fixed inset-x-3 mx-auto max-w-[360px]"
              : `absolute top-full mt-1.5 min-w-[230px] max-w-[320px] ${
                  align === "right" ? "right-0" : "left-0"
                }`
          } z-50 max-h-[280px] overflow-y-auto rounded-[8px] border border-[#D1D5DB] bg-[#FFFFFF] p-1.5 shadow-[0_12px_32px_rgba(41,42,46,0.14)]`}
        >
          <div className="space-y-0.5">
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`flex min-h-[36px] w-full items-center justify-between gap-2 rounded-[6px] px-2.5 py-1.5 text-left text-[13px] transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#EDF4FF] font-medium text-[#1559BC]"
                      : "text-[#292A2E] hover:bg-[#F7F8FA]"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    {opt.badge && (
                      <span className="shrink-0 rounded-[4px] border border-[#D1D5DB] bg-[#FFFFFF] px-1.5 py-0 font-mono text-[10px] text-[#575962]">
                        {opt.badge}
                      </span>
                    )}
                    <span className="truncate">{opt.label}</span>
                  </span>

                  <span className="flex shrink-0 items-center gap-1.5">
                    {typeof opt.count === "number" && (
                      <span className="caption font-mono tabular-nums text-[#575962]">
                        {opt.count}
                      </span>
                    )}
                    {isSelected && (
                      <Check
                        className="h-3.5 w-3.5 text-[#1868DB]"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
