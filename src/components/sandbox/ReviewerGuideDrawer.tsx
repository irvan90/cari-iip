"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Circle, Play, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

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
  onRunScenario5PersonaSearch: (personaId: string, query: string) => void;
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
  onRunScenario5PersonaSearch,
}: ReviewerGuideDrawerProps) {
  const [completed, setCompleted] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const toggleCompleted = (id: number) => {
    setCompleted((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#18181B]/40"
      role="dialog"
      aria-modal="true"
      aria-label="Panduan Uji Coba Reviewer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-[540px] flex-col border-l border-[#E4E6EB] bg-[#FFFFFF] shadow-[0_12px_32px_rgba(24, 24, 27,0.16)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E4E6EB] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="caption font-mono text-[#00528C]">
              Panduan Demo &amp; Reviewer · Estimasi &lt; 5 menit
            </p>
            <h2 className="headline-sm mt-1 text-[#18181B]">
              5 Skenario Uji Coba CARI by IIP Enterprise
            </h2>
            <p className="body-sm mt-1 text-[#52525B]">
              Uji langsung Hybrid Vector Search, Dynamic Scope 6 Level, Isolasi Draft, Zero-Secret Guardrail, dan Permission Lintas Unit.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] text-[#52525B] hover:bg-[#F6F7F9] hover:text-[#18181B] active:bg-[#ECEEF1] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scenarios */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
          {/* Scenario 5 (Enterprise Permission - Highlighted First for Presentation) */}
          <Card className="border-[#0066AE]/45 bg-[#EBF4FB]/25">
            <button
              type="button"
              aria-pressed={Boolean(completed[5])}
              onClick={() => toggleCompleted(5)}
              className="flex items-center gap-2 text-left cursor-pointer"
            >
              {completed[5] ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#0066AE]" aria-hidden="true" />
              ) : (
                <Circle className="h-5 w-5 shrink-0 text-[#65656F]" aria-hidden="true" />
              )}
              <span className="label-lg text-[#18181B]">
                Skenario 5: Enterprise Permission &amp; Targeted Share
              </span>
            </button>
            <p className="body-sm mt-2 text-[#52525B]">
              Buktikan isolasi hak akses di Qdrant: <strong>Member Tim IIP</strong> bisa membaca hasil UAT AHLI (Targeted), sedangkan <strong>Member Tim Core Ops</strong> terisolasi (0 hasil). <strong>Admin Tim HCM</strong> bisa akses Aturan Kerja (Company), namun terisolasi dari Jadwal Freeze SAQ (Group Teknologi).
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                variant="primary"
                size="compact"
                onClick={() => {
                  onRunScenario5PersonaSearch("member-iip", "hasil testing UAT AHLI");
                  setCompleted((p) => ({ ...p, 5: true }));
                }}
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Member IIP: Cari UAT AHLI</span>
              </Button>
              <Button
                variant="secondary"
                size="compact"
                onClick={() => {
                  onRunScenario5PersonaSearch("member-coreops", "hasil testing UAT AHLI");
                  setCompleted((p) => ({ ...p, 5: true }));
                }}
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Member Core Ops: Cari UAT AHLI (Terisolasi)</span>
              </Button>
              <Button
                variant="secondary"
                size="compact"
                onClick={() => {
                  onRunScenario5PersonaSearch("admin-hcm", "jadwal freeze changes");
                  setCompleted((p) => ({ ...p, 5: true }));
                }}
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Admin HCM: Cari Freeze SAQ (Terisolasi)</span>
              </Button>
              <Button
                variant="tertiary"
                size="compact"
                className="border border-[#CFD4DC] bg-[#FFFFFF]"
                onClick={() => {
                  onRunScenario5PersonaSearch("admin-hcm", "ketentuan cuti tahunan");
                  setCompleted((p) => ({ ...p, 5: true }));
                }}
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Admin HCM: Cari Aturan Cuti (Company)</span>
              </Button>
            </div>
          </Card>

          {/* Scenario 1 */}
          <Card>
            <div className="flex items-start justify-between gap-2">
              <button
                type="button"
                aria-pressed={Boolean(completed[1])}
                onClick={() => toggleCompleted(1)}
                className="flex items-center gap-2 text-left cursor-pointer"
              >
                {completed[1] ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#0066AE]" aria-hidden="true" />
                ) : (
                  <Circle className="h-5 w-5 shrink-0 text-[#65656F]" aria-hidden="true" />
                )}
                <span className="label-lg text-[#18181B]">
                  Skenario 1: Hybrid Semantic &amp; Lexical Search
                </span>
              </button>
            </div>
            <p className="body-sm mt-2 text-[#52525B]">
              Uji pencarian semantik masalah operasional (&ldquo;layar tv blank hitam atau freeze&rdquo;) serta string presisi IP server Prod AHLI via BM25.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                variant="primary"
                size="compact"
                onClick={() => {
                  onRunScenario1("layar tv blank hitam atau freeze");
                  setCompleted((p) => ({ ...p, 1: true }));
                }}
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Uji &ldquo;layar tv blank hitam atau freeze&rdquo;</span>
              </Button>
              <Button
                variant="secondary"
                size="compact"
                onClick={() => {
                  onRunScenario1("10.30.41.10");
                  setCompleted((p) => ({ ...p, 1: true }));
                }}
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Uji IP &ldquo;10.30.41.10&rdquo;</span>
              </Button>
            </div>
          </Card>

          {/* Scenario 2 */}
          <Card>
            <button
              type="button"
              aria-pressed={Boolean(completed[2])}
              onClick={() => toggleCompleted(2)}
              className="flex items-center gap-2 text-left cursor-pointer"
            >
              {completed[2] ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#0066AE]" aria-hidden="true" />
              ) : (
                <Circle className="h-5 w-5 shrink-0 text-[#65656F]" aria-hidden="true" />
              )}
              <span className="label-lg text-[#18181B]">
                Skenario 2: Dynamic Scope Filter (Qdrant)
              </span>
            </button>
            <p className="body-sm mt-2 text-[#52525B]">
              Nonaktifkan project <strong>DADU</strong> di sidebar kiri lalu cari &ldquo;IP server database DADU&rdquo; untuk membuktikan{" "}
              <code>Inventaris_Server_DB_&amp;_SR_DADU.md</code> tersaring di level Qdrant Payload Filter.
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
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Matikan DADU &amp; Cari</span>
              </Button>
              <Button
                variant="tertiary"
                size="compact"
                onClick={onRestoreAllScope}
                className="border border-[#CFD4DC]"
              >
                <span>Pilih Semua Scope Lagi</span>
              </Button>
            </div>
          </Card>

          {/* Scenario 3 */}
          <Card>
            <button
              type="button"
              aria-pressed={Boolean(completed[3])}
              onClick={() => toggleCompleted(3)}
              className="flex items-center gap-2 text-left cursor-pointer"
            >
              {completed[3] ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#0066AE]" aria-hidden="true" />
              ) : (
                <Circle className="h-5 w-5 shrink-0 text-[#65656F]" aria-hidden="true" />
              )}
              <span className="label-lg text-[#18181B]">
                Skenario 3: Isolasi Draft vs Published Sync
              </span>
            </button>
            <p className="body-sm mt-2 text-[#52525B]">
              Dokumen <em>DRAFT: Rencana Mode Offline PWA &amp; AI Summarizer AHLI v2</em> awalnya hanya ada di PostgreSQL. Cari dulu &ldquo;mode offline PWA AHLI v2&rdquo;, lalu buka Knowledge Base sebagai Admin Tim IIP dan klik <strong>Publish</strong>.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button
                variant="secondary"
                size="compact"
                onClick={() => onRunScenario3Search()}
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>1. Cari &ldquo;mode offline PWA AHLI v2&rdquo;</span>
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
              aria-pressed={Boolean(completed[4])}
              onClick={() => toggleCompleted(4)}
              className="flex items-center gap-2 text-left cursor-pointer"
            >
              {completed[4] ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#0066AE]" aria-hidden="true" />
              ) : (
                <Circle className="h-5 w-5 shrink-0 text-[#65656F]" aria-hidden="true" />
              )}
              <span className="label-lg text-[#18181B]">
                Skenario 4: Postman JSON &amp; Zero-Secret Policy
              </span>
            </button>
            <p className="body-sm mt-2 text-[#52525B]">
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
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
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
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Uji Blokir Zero-Secret</span>
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
