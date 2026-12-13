"use client";

import React from "react";
import {
  BookOpen,
  Compass,
  MessageSquareText,
  RotateCcw,
  Search,
  Shield,
  User,
} from "lucide-react";
import { CariIipLogo } from "@/components/ui/CariIipLogo";
import { Button } from "@/components/ui/Button";
import type { UserRole } from "@/lib/types";

export type ActiveTab = "search" | "chat" | "knowledge";

interface NavbarProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  role: UserRole;
  onChangeRole: (role: UserRole) => void;
  onOpenGuide: () => void;
  onRequestReset: () => void;
  isResetting: boolean;
  configured: boolean;
}

export function Navbar({
  activeTab,
  onChangeTab,
  role,
  onChangeRole,
  onOpenGuide,
  onRequestReset,
  isResetting,
  configured,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E7EB] bg-[#FFFFFF]">
      <div className="mx-auto flex max-w-[1440px] flex-col lg:h-[68px] lg:flex-row lg:items-center lg:justify-between lg:gap-4 lg:px-6">
        {/* Top Row on Mobile & Tablet / Left+Center on Desktop */}
        <div className="flex h-14 items-center justify-between gap-2 px-3 sm:px-4 lg:h-full lg:flex-1 lg:justify-start lg:gap-5 lg:px-0">
          <button
            type="button"
            onClick={() => onChangeTab("search")}
            className="shrink-0 cursor-pointer text-left"
            aria-label="CARI·IIP Beranda Smart Search"
          >
            <span className="hidden lg:inline-flex">
              <CariIipLogo />
            </span>
            <span className="inline-flex lg:hidden">
              <CariIipLogo compact />
            </span>
          </button>

          <span
            aria-hidden="true"
            className="hidden h-5 w-px shrink-0 bg-[#E5E7EB] lg:block"
          />

          {/* Desktop Navigation Underline Tabs */}
          <nav
            aria-label="Navigasi utama"
            className="hidden h-full items-stretch gap-1 lg:flex"
          >
            <div role="tablist" aria-label="Tampilan utama" className="flex h-full items-stretch gap-1">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "search"}
                onClick={() => onChangeTab("search")}
                className={`label-md inline-flex h-full items-center gap-2 whitespace-nowrap border-b-2 px-3 transition-colors cursor-pointer ${
                  activeTab === "search"
                    ? "border-[#1868DB] text-[#1559BC]"
                    : "border-transparent text-[#575962] hover:text-[#292A2E]"
                }`}
              >
                <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Smart Search</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "chat"}
                onClick={() => onChangeTab("chat")}
                className={`label-md inline-flex h-full items-center gap-2 whitespace-nowrap border-b-2 px-3 transition-colors cursor-pointer ${
                  activeTab === "chat"
                    ? "border-[#1868DB] text-[#1559BC]"
                    : "border-transparent text-[#575962] hover:text-[#292A2E]"
                }`}
              >
                <MessageSquareText className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Chat RAG</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "knowledge"}
                onClick={() => onChangeTab("knowledge")}
                className={`label-md inline-flex h-full items-center gap-2 whitespace-nowrap border-b-2 px-3 transition-colors cursor-pointer ${
                  activeTab === "knowledge"
                    ? "border-[#1868DB] text-[#1559BC]"
                    : "border-transparent text-[#575962] hover:text-[#292A2E]"
                }`}
              >
                <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Knowledge Base</span>
              </button>
            </div>
          </nav>

          {/* Mobile & Tablet Compact Controls (Right side of Row 1) */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2 lg:hidden">
            <div
              role="group"
              aria-label="Simulasi Peran Pengguna"
              className="inline-flex h-9 items-center rounded-full border border-[#D1D5DB] bg-[#F7F8FA] p-0.5"
            >
              <button
                type="button"
                aria-pressed={role === "admin"}
                onClick={() => onChangeRole("admin")}
                className={`label-sm inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-full px-2 sm:px-2.5 transition-colors cursor-pointer ${
                  role === "admin"
                    ? "border border-[#D1D5DB] bg-[#FFFFFF] text-[#1559BC]"
                    : "text-[#575962] hover:text-[#292A2E]"
                }`}
              >
                <Shield className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Admin</span>
              </button>
              <button
                type="button"
                aria-pressed={role === "viewer"}
                onClick={() => onChangeRole("viewer")}
                className={`label-sm inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-full px-2 sm:px-2.5 transition-colors cursor-pointer ${
                  role === "viewer"
                    ? "border border-[#D1D5DB] bg-[#FFFFFF] text-[#1559BC]"
                    : "text-[#575962] hover:text-[#292A2E]"
                }`}
              >
                <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Viewer</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenGuide}
              aria-label="Buka Panduan 4 Skenario Uji Coba"
              title="Panduan Uji Coba"
              className="inline-flex h-11 w-11 sm:w-auto sm:px-3.5 sm:gap-1.5 items-center justify-center rounded-full border border-[#1868DB] text-[#1868DB] hover:bg-[#EDF4FF] active:bg-[#DCE9FC] cursor-pointer"
            >
              <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="label-sm hidden sm:inline whitespace-nowrap">Panduan Uji</span>
            </button>

            {configured && (
              <button
                type="button"
                onClick={onRequestReset}
                disabled={isResetting}
                aria-label="Reset data sandbox ke awal"
                title="Reset Data"
                className="inline-flex h-11 w-10 sm:w-auto sm:px-3 sm:gap-1.5 items-center justify-center rounded-full text-[#292A2E] hover:bg-[#F7F8FA] active:bg-[#ECEEF2] disabled:text-[#666870] cursor-pointer"
              >
                <RotateCcw
                  className={`h-4 w-4 shrink-0 ${isResetting ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                <span className="label-sm hidden sm:inline whitespace-nowrap">Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile & Tablet Row 2: Equal-Width Underline Tabs */}
        <nav
          aria-label="Navigasi utama mobile"
          className="border-t border-[#E5E7EB] lg:hidden"
        >
          <div
            role="tablist"
            aria-label="Tampilan utama mobile"
            className="grid h-11 grid-cols-3"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "search"}
              onClick={() => onChangeTab("search")}
              className={`inline-flex h-full items-center justify-center gap-1.5 whitespace-nowrap border-b-2 px-2 text-[13px] font-medium transition-colors cursor-pointer ${
                activeTab === "search"
                  ? "border-[#1868DB] bg-[#EDF4FF]/50 text-[#1559BC]"
                  : "border-transparent text-[#575962] hover:text-[#292A2E]"
              }`}
            >
              <Search className="hidden h-3.5 w-3.5 shrink-0 sm:inline-block" aria-hidden="true" />
              <span className="sm:hidden">Search</span>
              <span className="hidden sm:inline">Smart Search</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "chat"}
              onClick={() => onChangeTab("chat")}
              className={`inline-flex h-full items-center justify-center gap-1.5 whitespace-nowrap border-b-2 px-2 text-[13px] font-medium transition-colors cursor-pointer ${
                activeTab === "chat"
                  ? "border-[#1868DB] bg-[#EDF4FF]/50 text-[#1559BC]"
                  : "border-transparent text-[#575962] hover:text-[#292A2E]"
              }`}
            >
              <MessageSquareText className="hidden h-3.5 w-3.5 shrink-0 sm:inline-block" aria-hidden="true" />
              <span>Chat RAG</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "knowledge"}
              onClick={() => onChangeTab("knowledge")}
              className={`inline-flex h-full items-center justify-center gap-1.5 whitespace-nowrap border-b-2 px-2 text-[13px] font-medium transition-colors cursor-pointer ${
                activeTab === "knowledge"
                  ? "border-[#1868DB] bg-[#EDF4FF]/50 text-[#1559BC]"
                  : "border-transparent text-[#575962] hover:text-[#292A2E]"
              }`}
            >
              <BookOpen className="hidden h-3.5 w-3.5 shrink-0 sm:inline-block" aria-hidden="true" />
              <span className="sm:hidden">Docs</span>
              <span className="hidden sm:inline">Knowledge Base</span>
            </button>
          </div>
        </nav>

        {/* Desktop Right: Role Switcher & Sandbox Controls */}
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <div
            role="group"
            aria-label="Simulasi Peran Pengguna"
            className="inline-flex h-9 items-center rounded-full border border-[#D1D5DB] bg-[#F7F8FA] p-0.5"
          >
            <button
              type="button"
              aria-pressed={role === "admin"}
              title="Mode Admin / Contributor (Kelola dokumen & publish)"
              onClick={() => onChangeRole("admin")}
              className={`label-sm inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full px-3 transition-colors cursor-pointer ${
                role === "admin"
                  ? "border border-[#D1D5DB] bg-[#FFFFFF] text-[#1559BC]"
                  : "text-[#575962] hover:text-[#292A2E]"
              }`}
            >
              <Shield className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Admin</span>
            </button>
            <button
              type="button"
              aria-pressed={role === "viewer"}
              title="Mode Member / Viewer (Read-only, Draft tersembunyi)"
              onClick={() => onChangeRole("viewer")}
              className={`label-sm inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full px-3 transition-colors cursor-pointer ${
                role === "viewer"
                  ? "border border-[#D1D5DB] bg-[#FFFFFF] text-[#1559BC]"
                  : "text-[#575962] hover:text-[#292A2E]"
              }`}
            >
              <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Viewer</span>
            </button>
          </div>

          <Button
            variant="secondary"
            size="compact"
            onClick={onOpenGuide}
            aria-label="Buka Panduan 4 Skenario Uji Coba"
            title="Buka Panduan 4 Skenario Uji Coba"
          >
            <Compass className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Panduan Uji</span>
          </Button>

          {configured && (
            <Button
              variant="tertiary"
              size="compact"
              onClick={onRequestReset}
              disabled={isResetting}
              aria-label="Reset data sandbox ke awal"
              title="Reset Data ke Seed Awal"
              className="border border-[#E5E7EB] px-3"
            >
              <RotateCcw
                className={`h-3.5 w-3.5 shrink-0 ${isResetting ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span className="hidden xl:inline">Reset</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
