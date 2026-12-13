"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Check,
  ChevronDown,
  Compass,
  MessageSquareText,
  RotateCcw,
  Search,
  Shield,
  ShieldCheck,
  User,
} from "lucide-react";
import { CariIipLogo } from "@/components/ui/CariIipLogo";
import { Button } from "@/components/ui/Button";
import type { DemoPersona } from "@/lib/types";

export type ActiveTab = "search" | "chat" | "knowledge";

interface NavbarProps {
  activeTab: ActiveTab;
  onChangeTab: (tab: ActiveTab) => void;
  personas: DemoPersona[];
  activePersona: DemoPersona;
  onChangePersona: (personaId: string) => void;
  onOpenGuide: () => void;
  onRequestReset: () => void;
  isResetting: boolean;
  configured: boolean;
}

function PersonaRoleIcon({
  role,
  className = "h-3.5 w-3.5 shrink-0",
}: {
  role: DemoPersona["role"];
  className?: string;
}) {
  if (role === "super_admin") {
    return <ShieldCheck className={className} aria-hidden="true" />;
  }
  if (role === "unit_admin") {
    return <Shield className={className} aria-hidden="true" />;
  }
  return <User className={className} aria-hidden="true" />;
}

function roleLabelShort(role: DemoPersona["role"]): string {
  if (role === "super_admin") return "Super Admin";
  if (role === "unit_admin") return "Unit Admin";
  return "Member";
}

export function Navbar({
  activeTab,
  onChangeTab,
  personas,
  activePersona,
  onChangePersona,
  onOpenGuide,
  onRequestReset,
  isResetting,
  configured,
}: NavbarProps) {
  const [personaOpen, setPersonaOpen] = useState(false);
  const desktopMenuRef = useRef<HTMLDivElement | null>(null);
  const mobileMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!personaOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setPersonaOpen(false);
      }
    };

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      const inDesktop = desktopMenuRef.current?.contains(target);
      const inMobile = mobileMenuRef.current?.contains(target);
      if (!inDesktop && !inMobile) {
        setPersonaOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousedown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousedown", handlePointerDown);
    };
  }, [personaOpen]);

  const adminPersonas = personas.filter((p) => p.role !== "member");
  const memberPersonas = personas.filter((p) => p.role === "member");

  const renderPersonaPopover = (isMobile: boolean) => (
    <div
      role="dialog"
      aria-label="Pilih Persona Simulasi Akses"
      className={
        isMobile
          ? "fixed inset-x-3 top-[60px] z-50 mx-auto max-w-[360px] rounded-[10px] border border-[#D1D5DB] bg-[#FFFFFF] p-2 shadow-[0_12px_32px_rgba(41,42,46,0.16)]"
          : "absolute right-0 top-full z-50 mt-2 w-[350px] rounded-[10px] border border-[#D1D5DB] bg-[#FFFFFF] p-2 shadow-[0_12px_32px_rgba(41,42,46,0.16)]"
      }
    >
      <div className="border-b border-[#E5E7EB] px-2.5 py-2">
        <p className="label-sm text-[#292A2E]">
          Simulasi Persona &amp; Unit Kerja
        </p>
        <p className="caption mt-0.5 text-[#575962]">
          Uji permission hierarki (Company ke Team) dan isolasi Qdrant dalam 1 klik.
        </p>
      </div>

      <div className="max-h-[380px] space-y-2 overflow-y-auto py-2">
        <div>
          <p className="caption px-2.5 pb-1 font-medium text-[#575962]">
            Mode Admin (Bisa Publish &amp; Kelola Unit)
          </p>
          <div className="space-y-0.5">
            {adminPersonas.map((persona) => {
              const isSelected = persona.id === activePersona.id;
              return (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => {
                    onChangePersona(persona.id);
                    setPersonaOpen(false);
                  }}
                  className={`flex w-full items-start gap-2.5 rounded-[8px] px-2.5 py-2 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#EDF4FF] text-[#1559BC]"
                      : "text-[#292A2E] hover:bg-[#F7F8FA]"
                  }`}
                >
                  <PersonaRoleIcon
                    role={persona.role}
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      isSelected ? "text-[#1559BC]" : "text-[#575962]"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="label-sm font-semibold">
                        {persona.name}
                      </span>
                      <span className="rounded-[4px] border border-[#D1D5DB] bg-[#FFFFFF] px-1.5 py-0 font-mono text-[10.5px] text-[#575962]">
                        {persona.unitCode}
                      </span>
                    </div>
                    <p className="caption mt-0.5 leading-4 text-[#575962]">
                      {persona.summary}
                    </p>
                  </div>
                  {isSelected && (
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#1868DB]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-[#E5E7EB] pt-2">
          <p className="caption px-2.5 pb-1 font-medium text-[#575962]">
            Mode Member (Read-Only, Draft Tersembunyi)
          </p>
          <div className="space-y-0.5">
            {memberPersonas.map((persona) => {
              const isSelected = persona.id === activePersona.id;
              return (
                <button
                  key={persona.id}
                  type="button"
                  onClick={() => {
                    onChangePersona(persona.id);
                    setPersonaOpen(false);
                  }}
                  className={`flex w-full items-start gap-2.5 rounded-[8px] px-2.5 py-2 text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#EDF4FF] text-[#1559BC]"
                      : "text-[#292A2E] hover:bg-[#F7F8FA]"
                  }`}
                >
                  <PersonaRoleIcon
                    role={persona.role}
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      isSelected ? "text-[#1559BC]" : "text-[#575962]"
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="label-sm font-semibold">
                        {persona.name}
                      </span>
                      <span className="rounded-[4px] border border-[#D1D5DB] bg-[#FFFFFF] px-1.5 py-0 font-mono text-[10.5px] text-[#575962]">
                        {persona.unitCode}
                      </span>
                    </div>
                    <p className="caption mt-0.5 leading-4 text-[#575962]">
                      {persona.summary}
                    </p>
                  </div>
                  {isSelected && (
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#1868DB]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );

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
            <div
              role="tablist"
              aria-label="Tampilan utama"
              className="flex h-full items-stretch gap-1"
            >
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
                <MessageSquareText
                  className="h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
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

          {/* Mobile & Tablet Compact Controls */}
          <div className="flex shrink-0 items-center gap-1 sm:gap-2 lg:hidden">
            <div ref={mobileMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setPersonaOpen((prev) => !prev)}
                aria-expanded={personaOpen}
                aria-haspopup="dialog"
                aria-label={`Ganti persona demo (aktif: ${activePersona.name})`}
                className="inline-flex h-10 max-w-[168px] items-center gap-1.5 rounded-full border border-[#D1D5DB] bg-[#F7F8FA] px-2.5 text-[#292A2E] hover:border-[#9CA3AF] cursor-pointer"
              >
                <PersonaRoleIcon
                  role={activePersona.role}
                  className="h-3.5 w-3.5 shrink-0 text-[#1559BC]"
                />
                <span className="label-sm truncate">{activePersona.name}</span>
                <ChevronDown
                  className="h-3.5 w-3.5 shrink-0 text-[#575962]"
                  aria-hidden="true"
                />
              </button>

              {personaOpen && renderPersonaPopover(true)}
            </div>

            <button
              type="button"
              onClick={onOpenGuide}
              aria-label="Buka Panduan Skenario Uji Coba"
              title="Panduan Uji Coba"
              className="inline-flex h-11 w-11 sm:w-auto sm:px-3.5 sm:gap-1.5 items-center justify-center rounded-full border border-[#1868DB] text-[#1868DB] hover:bg-[#EDF4FF] active:bg-[#DCE9FC] cursor-pointer"
            >
              <Compass className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="label-sm hidden sm:inline whitespace-nowrap">
                Panduan Uji
              </span>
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
                <span className="label-sm hidden sm:inline whitespace-nowrap">
                  Reset
                </span>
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
              <Search
                className="hidden h-3.5 w-3.5 shrink-0 sm:inline-block"
                aria-hidden="true"
              />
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
              <MessageSquareText
                className="hidden h-3.5 w-3.5 shrink-0 sm:inline-block"
                aria-hidden="true"
              />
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
              <BookOpen
                className="hidden h-3.5 w-3.5 shrink-0 sm:inline-block"
                aria-hidden="true"
              />
              <span className="sm:hidden">Docs</span>
              <span className="hidden sm:inline">Knowledge Base</span>
            </button>
          </div>
        </nav>

        {/* Desktop Right: Demo Persona Switcher & Sandbox Controls */}
        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <div ref={desktopMenuRef} className="relative">
            <button
              type="button"
              onClick={() => setPersonaOpen((prev) => !prev)}
              aria-expanded={personaOpen}
              aria-haspopup="dialog"
              aria-label={`Simulasi persona aktif: ${activePersona.name}`}
              className="inline-flex h-9 items-center gap-2 rounded-full border border-[#D1D5DB] bg-[#F7F8FA] pl-3 pr-2.5 text-[#292A2E] hover:border-[#9CA3AF] hover:bg-[#ECEEF2]/60 transition-colors cursor-pointer"
            >
              <PersonaRoleIcon
                role={activePersona.role}
                className="h-3.5 w-3.5 shrink-0 text-[#1559BC]"
              />
              <span className="label-sm font-medium whitespace-nowrap">
                {activePersona.name}
              </span>
              <span className="rounded-[4px] border border-[#D1D5DB] bg-[#FFFFFF] px-1.5 py-0 font-mono text-[10.5px] text-[#575962]">
                {roleLabelShort(activePersona.role)}
              </span>
              <ChevronDown
                className="h-3.5 w-3.5 shrink-0 text-[#575962]"
                aria-hidden="true"
              />
            </button>

            {personaOpen && renderPersonaPopover(false)}
          </div>

          <Button
            variant="secondary"
            size="compact"
            onClick={onOpenGuide}
            aria-label="Buka Panduan Skenario Uji Coba"
            title="Buka Panduan Skenario Uji Coba"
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
