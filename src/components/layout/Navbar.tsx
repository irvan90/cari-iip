"use client";

import React from "react";
import { BookOpen, Compass, RotateCcw, Search, Shield, User } from "lucide-react";
import { CariIipLogo } from "@/components/ui/CariIipLogo";
import { Chip } from "@/components/ui/Chip";
import { Button } from "@/components/ui/Button";
import type { UserRole } from "@/lib/types";

export type ActiveTab = "search" | "knowledge";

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
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 md:h-[84px] md:flex-nowrap md:px-6 md:py-0">
        {/* Left: Logo */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onChangeTab("search")}
            className="cursor-pointer text-left"
          >
            <span className="hidden md:inline-flex">
              <CariIipLogo />
            </span>
            <span className="inline-flex md:hidden">
              <CariIipLogo compact />
            </span>
          </button>

          <div className="hidden xl:inline-flex">
            <Chip variant="neutral">Mode Demo — 100% Data Dummy</Chip>
          </div>
        </div>

        {/* Center: Navigation Tabs */}
        <nav
          aria-label="Navigasi utama"
          className="order-3 flex w-full items-center gap-2 border-t border-[#E5E7EB] pt-2 md:order-none md:w-auto md:border-t-0 md:pt-0"
        >
          <button
            type="button"
            onClick={() => onChangeTab("search")}
            className={`label-md inline-flex h-10 items-center gap-2 rounded-full px-4 transition-colors cursor-pointer ${
              activeTab === "search"
                ? "bg-[#1868DB]/10 text-[#1868DB]"
                : "text-[#292A2E] hover:bg-[#F7F8FA]"
            }`}
          >
            <Search className="h-4 w-4" />
            <span>Smart Search</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeTab("knowledge")}
            className={`label-md inline-flex h-10 items-center gap-2 rounded-full px-4 transition-colors cursor-pointer ${
              activeTab === "knowledge"
                ? "bg-[#1868DB]/10 text-[#1868DB]"
                : "text-[#292A2E] hover:bg-[#F7F8FA]"
            }`}
          >
            <BookOpen className="h-4 w-4" />
            <span>Knowledge Base</span>
          </button>
        </nav>

        {/* Right: Role Switcher & Sandbox Controls */}
        <div className="flex items-center gap-2">
          {/* Role Switcher */}
          <div
            role="group"
            aria-label="Simulasi Peran Pengguna"
            className="inline-flex h-10 items-center rounded-full border border-[#E5E7EB] bg-[#F7F8FA] p-1"
          >
            <button
              type="button"
              onClick={() => onChangeRole("admin")}
              className={`label-sm inline-flex h-8 items-center gap-1.5 rounded-full px-3 transition-colors cursor-pointer ${
                role === "admin"
                  ? "bg-[#FFFFFF] text-[#1868DB] border border-[#E5E7EB]"
                  : "text-[#292A2E]/75 hover:text-[#292A2E]"
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Admin / Contributor</span>
              <span className="sm:hidden">Admin</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeRole("viewer")}
              className={`label-sm inline-flex h-8 items-center gap-1.5 rounded-full px-3 transition-colors cursor-pointer ${
                role === "viewer"
                  ? "bg-[#FFFFFF] text-[#1868DB] border border-[#E5E7EB]"
                  : "text-[#292A2E]/75 hover:text-[#292A2E]"
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Member / Viewer</span>
              <span className="sm:hidden">Viewer</span>
            </button>
          </div>

          <Button
            variant="secondary"
            onClick={onOpenGuide}
            className="px-4"
            title="Buka Panduan 4 Skenario Uji Coba"
          >
            <Compass className="h-4 w-4" />
            <span className="hidden lg:inline">Panduan Uji Coba</span>
          </Button>

          {configured && (
            <Button
              variant="tertiary"
              onClick={onRequestReset}
              disabled={isResetting}
              title="Reset Data ke Seed Awal"
              className="px-3"
            >
              <RotateCcw
                className={`h-4 w-4 ${isResetting ? "animate-spin" : ""}`}
              />
              <span className="hidden xl:inline">Reset Data</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
