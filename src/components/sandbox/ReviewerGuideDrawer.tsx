"use client";

import React, { useState } from "react";
import { CheckCircle2, Circle, Play, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";

interface ReviewerGuideDrawerProps {
  open: boolean;
  onClose: () => void;
  onRunScenario1: (query: string) => void;
  onRunScenario2Isolate: () => void;
  onRestoreAllScope: () => void;
  onRunScenario3Search: () => void;
  onRunScenario3GoToDraft: () => void;
  onRunScenario4Postman: () => void;
  onRunScenario4Secret: () => void;
}

export function ReviewerGuideDrawer({
  open,
  onClose,
  onRunScenario1,
  onRunScenario2Isolate,
  onRestoreAllScope,
  onRunScenario3Search,
  onRunScenario3GoToDraft,
  onRunScenario4Postman,
  onRunScenario4Secret,
}: ReviewerGuideDrawerProps) {
  const [completed, setCompleted] = useState<Record<number, boolean>>({});

  if (!open) return null;

  const toggleCompleted = (id: number) => {
    setCompleted((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#292A2E]/35"
      role="dialog"
      aria-modal="true"
      aria-label="Panduan Uji Coba Reviewer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-lg flex-col border-l border-[#E5E7EB] bg-[#FFFFFF] shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E5E7EB] px-6 py-4">
          <div>
            <Chip variant="primary">Panduan Reviewer (&lt; 5 Menit)</Chip>
            <h2 className="headline-sm mt-2 text-[#292A2E]">
              4 Skenario Uji Coba CARI·IIP
            </h2>
            <p className="body-sm mt-0.5 text-[#292A2E]/70">
              Uji langsung Real Hybrid Vector Search, Dynamic Scope, Draft Isolation, dan Zero-Secret Guardrail.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#292A2E]/70 hover:bg-[#F7F8FA] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scenarios */}
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          {/* Scenario 1 */}
          <Card>
            <div className="flex items-start justify-between gap-2">
              <button
                type="button"
                onClick={() => toggleCompleted(1)}
                className="flex items-center gap-2 text-left cursor-pointer"
              >
                {completed[1] ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#1868DB]" />
                ) : (
                  <Circle className="h-5 w-5 shrink-0 text-[#E5E7EB]" />
                )}
                <span className="label-lg text-[#292A2E]">
                  Skenario 1: Hybrid Semantic &amp; Lexical Search
                </span>
              </button>
            </div>
            <p className="body-sm mt-2 text-[#292A2E]/75">
              Uji sinonim lintas bahasa (&ldquo;cara bayar pakai QR&rdquo; ke JSON{" "}
              <code>payment_method: QRIS</code>) serta string presisi IP server via BM25.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                variant="primary"
                size="compact"
                onClick={() => {
                  onRunScenario1("cara bayar pakai QR");
                  setCompleted((p) => ({ ...p, 1: true }));
                }}
              >
                <Play className="h-3.5 w-3.5" />
                <span>Uji &ldquo;cara bayar pakai QR&rdquo;</span>
              </Button>
              <Button
                variant="secondary"
                size="compact"
                onClick={() => {
                  onRunScenario1("10.24.10.15");
                  setCompleted((p) => ({ ...p, 1: true }));
                }}
              >
                <Play className="h-3.5 w-3.5" />
                <span>Uji IP &ldquo;10.24.10.15&rdquo;</span>
              </Button>
            </div>
          </Card>

          {/* Scenario 2 */}
          <Card>
            <button
              type="button"
              onClick={() => toggleCompleted(2)}
              className="flex items-center gap-2 text-left cursor-pointer"
            >
              {completed[2] ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#1868DB]" />
              ) : (
                <Circle className="h-5 w-5 shrink-0 text-[#E5E7EB]" />
              )}
              <span className="label-lg text-[#292A2E]">
                Skenario 2: Dynamic Scope Filter (Qdrant)
              </span>
            </button>
            <p className="body-sm mt-2 text-[#292A2E]/75">
              Nonaktifkan project <strong>Core Infrastructure</strong> di sidebar kiri lalu cari &ldquo;IP server staging&rdquo; untuk membuktikan{" "}
              <code>Server_Metadata_Inventory.md</code> tersaring di level Qdrant Payload Filter.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                variant="primary"
                size="compact"
                onClick={() => {
                  onRunScenario2Isolate();
                  setCompleted((p) => ({ ...p, 2: true }));
                }}
              >
                <Play className="h-3.5 w-3.5" />
                <span>Matikan Core Infra &amp; Cari</span>
              </Button>
              <Button
                variant="tertiary"
                size="compact"
                onClick={onRestoreAllScope}
                className="border border-[#E5E7EB]"
              >
                <span>Pilih Semua Scope Lagi</span>
              </Button>
            </div>
          </Card>

          {/* Scenario 3 */}
          <Card>
            <button
              type="button"
              onClick={() => toggleCompleted(3)}
              className="flex items-center gap-2 text-left cursor-pointer"
            >
              {completed[3] ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#1868DB]" />
              ) : (
                <Circle className="h-5 w-5 shrink-0 text-[#E5E7EB]" />
              )}
              <span className="label-lg text-[#292A2E]">
                Skenario 3: Isolasi Draft vs Published Sync
              </span>
            </button>
            <p className="body-sm mt-2 text-[#292A2E]/75">
              Dokumen <em>DRAFT: Rencana Migrasi Payment Engine v3</em> awalnya hanya ada di PostgreSQL. Cari dulu &ldquo;migrasi kafka v3&rdquo;, lalu buka Knowledge Base dan klik <strong>Publish</strong>.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="compact"
                onClick={() => onRunScenario3Search()}
              >
                <Play className="h-3.5 w-3.5" />
                <span>1. Cari &ldquo;migrasi kafka v3&rdquo;</span>
              </Button>
              <Button
                variant="primary"
                size="compact"
                onClick={() => {
                  onRunScenario3GoToDraft();
                  setCompleted((p) => ({ ...p, 3: true }));
                }}
              >
                <span>2. Buka Draft di Knowledge Base</span>
              </Button>
            </div>
          </Card>

          {/* Scenario 4 */}
          <Card>
            <button
              type="button"
              onClick={() => toggleCompleted(4)}
              className="flex items-center gap-2 text-left cursor-pointer"
            >
              {completed[4] ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#1868DB]" />
              ) : (
                <Circle className="h-5 w-5 shrink-0 text-[#E5E7EB]" />
              )}
              <span className="label-lg text-[#292A2E]">
                Skenario 4: Postman JSON &amp; Zero-Secret Policy
              </span>
            </button>
            <p className="body-sm mt-2 text-[#292A2E]/75">
              Uji konversi otomatis Postman Collection v2.1 menjadi chunk per endpoint, dan uji pemblokiran otomatis saat teks mengandung{" "}
              <code>password=rahasia123</code>.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="compact"
                onClick={() => {
                  onRunScenario4Postman();
                  setCompleted((p) => ({ ...p, 4: true }));
                }}
              >
                <Play className="h-3.5 w-3.5" />
                <span>Uji Postman Parser</span>
              </Button>
              <Button
                variant="danger"
                size="compact"
                onClick={() => {
                  onRunScenario4Secret();
                  setCompleted((p) => ({ ...p, 4: true }));
                }}
              >
                <Play className="h-3.5 w-3.5" />
                <span>Uji Blokir Zero-Secret</span>
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
