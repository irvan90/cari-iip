"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export function Input({ className = "", ...props }: InputProps) {
  return (
    <input
      className={`body-sm h-11 sm:h-10 w-full rounded-[6px] border border-[#CFD4DC] bg-[#FFFFFF] px-[12px] py-[10px] text-[#18181B] placeholder:text-[#65656F] hover:border-[#9CA3AF] focus-visible:border-[#0066AE] focus-visible:ring-2 focus-visible:ring-[#0066AE]/25 focus-visible:outline-none disabled:bg-[#F6F7F9] disabled:text-[#52525B] ${className}`}
      {...props}
    />
  );
}

interface ParsedOption {
  value: string;
  label: string;
  disabled?: boolean;
}

function extractText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join("");
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return "";
}

function extractSelectOptions(children: React.ReactNode): ParsedOption[] {
  const result: ParsedOption[] = [];
  React.Children.forEach(children, (child) => {
    if (!child) return;
    if (Array.isArray(child)) {
      result.push(...extractSelectOptions(child));
      return;
    }
    if (!React.isValidElement(child)) return;

    if (child.type === React.Fragment) {
      const fragProps = child.props as { children?: React.ReactNode };
      result.push(...extractSelectOptions(fragProps.children));
      return;
    }

    if (child.type === "option") {
      const optProps = child.props as React.OptionHTMLAttributes<HTMLOptionElement>;
      const label = extractText(optProps.children);
      const value =
        optProps.value !== undefined ? String(optProps.value) : label;
      result.push({
        value,
        label,
        disabled: Boolean(optProps.disabled),
      });
    }
  });
  return result;
}

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

export function Select({
  id,
  className = "",
  value,
  defaultValue,
  onChange,
  disabled,
  children,
  "aria-label": ariaLabel,
}: SelectProps) {
  const options = useMemo(() => extractSelectOptions(children), [children]);
  const [open, setOpen] = useState(false);
  const [internalValue, setInternalValue] = useState<string>(
    defaultValue !== undefined ? String(defaultValue) : options[0]?.value ?? ""
  );
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const currentValue = value !== undefined ? String(value) : internalValue;
  const selectedOption =
    options.find((opt) => opt.value === currentValue) ?? options[0];

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handlePointerDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    // Capture phase so Escape closes the dropdown before closing a parent Modal
    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("mousedown", handlePointerDown);
    };
  }, [open]);

  const handleSelect = (nextValue: string) => {
    if (value === undefined) {
      setInternalValue(nextValue);
    }
    onChange?.({
      target: { value: nextValue },
      currentTarget: { value: nextValue },
    } as React.ChangeEvent<HTMLSelectElement>);
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={`body-sm flex h-11 sm:h-10 w-full items-center justify-between gap-2 rounded-[6px] border border-[#CFD4DC] bg-[#FFFFFF] px-[12px] text-left text-[#18181B] hover:border-[#9CA3AF] focus-visible:border-[#0066AE] focus-visible:ring-2 focus-visible:ring-[#0066AE]/25 focus-visible:outline-none disabled:bg-[#F6F7F9] disabled:text-[#52525B] disabled:cursor-not-allowed cursor-pointer ${className}`}
      >
        <span className="min-w-0 flex-1 truncate">
          {selectedOption?.label ?? ""}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[#52525B] transition-transform ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={ariaLabel}
          className="absolute left-0 right-0 top-full z-50 mt-1.5 max-h-[240px] overflow-y-auto rounded-[8px] border border-[#CFD4DC] bg-[#FFFFFF] p-1.5 shadow-[0_12px_32px_rgba(24, 24, 27,0.14)]"
        >
          {options.length === 0 ? (
            <p className="caption px-2.5 py-2 text-[#52525B]">
              Tidak ada opsi tersedia.
            </p>
          ) : (
            <div className="space-y-0.5">
              {options.map((opt) => {
                const isSelected = opt.value === currentValue;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={opt.disabled}
                    onClick={() => !opt.disabled && handleSelect(opt.value)}
                    className={`flex min-h-[36px] w-full items-center justify-between gap-2 rounded-[6px] px-2.5 py-1.5 text-left text-[13px] transition-colors ${
                      opt.disabled
                        ? "text-[#65656F] cursor-not-allowed"
                        : isSelected
                        ? "bg-[#EBF4FB] font-medium text-[#00528C] cursor-pointer"
                        : "text-[#18181B] hover:bg-[#F6F7F9] cursor-pointer"
                    }`}
                  >
                    <span className="min-w-0 flex-1 break-words">
                      {opt.label}
                    </span>
                    {isSelected && (
                      <Check
                        className="h-3.5 w-3.5 shrink-0 text-[#0066AE]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
