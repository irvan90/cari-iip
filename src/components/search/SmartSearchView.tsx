"use client";

import React from "react";
import { AlertCircle, Code2, Filter, Loader2, Search, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SearchResultCard } from "@/components/search/SearchResultCard";
import type { DemoPersona, QdrantQuerySpec, SearchResultItem } from "@/lib/types";

interface SmartSearchViewProps {
  query: string;
  onChangeQuery: (value: string) => void;
  onSubmitSearch: (overrideQuery?: string) => void;
  isSearching: boolean;
  hasSearched: boolean;
  searchError: string | null;
  results: SearchResultItem[];
  latencyMs: number;
  querySpec: QdrantQuerySpec | null;
  emptyScope: boolean;
  activeScopeCount: number;
  totalPublishedCount: number;
  totalPublishedChunks: number;
  projectCount: number;
  draftCount: number;
  activePersona: DemoPersona;
  onOpenMobileScope: () => void;
  onSelectAllScope: () => void;
  onGoToKnowledgeBase: () => void;
  onOpenDocument: (docId: string, sectionTitle: string) => void;
  onInspectQuery: (item: SearchResultItem | null) => void;
}

const EXAMPLE_QUERIES = [
  {
    query: "ketentuan cuti tahunan dan jam kerja",
    note: "Tim HCM (Share Level: Company, berlaku untuk semua unit)",
  },
  {
    query: "jadwal freeze changes akhir tahun 2026",
    note: "Bureau SAQ (Share Level: Division DIV-APP)",
  },
  {
    query: "hasil testing UAT AHLI v1.8",
    note: "Bureau UAT (Targeted Share ke Tim IIP)",
  },
  {
    query: "BRD integrasi SSO PortalKu",
    note: "Bureau BA (Targeted Share ke Tim IIP & Bureau UAT)",
  },
  {
    query: "10.30.41.10",
    note: "Pencarian presisi IP server Prod AHLI via BM25",
  },
  {
    query: "layar tv blank hitam atau freeze",
    note: "Runbook troubleshooting common issues DADU (Tim IIP)",
  },
];

export function SmartSearchView({
  query,
  onChangeQuery,
  onSubmitSearch,
  isSearching,
  hasSearched,
  searchError,
  results,
  latencyMs,
  querySpec,
  emptyScope,
  activeScopeCount,
  totalPublishedCount,
  totalPublishedChunks,
  projectCount,
  draftCount,
  activePersona,
  onOpenMobileScope,
  onSelectAllScope,
  onGoToKnowledgeBase,
  onOpenDocument,
  onInspectQuery,
}: SmartSearchViewProps) {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 md:px-8 md:py-8">
      {/* Header & Command Search Panel */}
      <div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 sm:flex-1">
            <h1 className="headline-sm text-[#292A2E]">
              Pencarian Pengetahuan Kontekstual
            </h1>
            <p className="body-sm mt-1.5 max-w-2xl text-[#575962]">
              Cari dokumentasi teknis lintas project dengan bahasa alami (Indonesia atau Inggris) maupun string presisi seperti IP server dan header API. Semua hasil bersumber langsung dari teks asli, 0% halusinasi.
            </p>
          </div>

          <Button
            variant="secondary"
            size="compact"
            onClick={onOpenMobileScope}
            className="self-start shrink-0 lg:hidden"
          >
            <Filter className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              Scope ({activeScopeCount}/{totalPublishedCount})
            </span>
          </Button>
        </div>

        {/* Search Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitSearch();
          }}
          className="mt-5 flex flex-col gap-2.5 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#575962]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => onChangeQuery(e.target.value)}
              placeholder="Tulis pertanyaan atau kode teknis, mis. 10.30.41.10, SR-2026-DADU-0112, atau layar tv blank"
              aria-label="Pertanyaan atau kata kunci pencarian"
              className="body-md h-12 w-full rounded-[8px] border border-[#D1D5DB] bg-[#FFFFFF] pl-10 pr-10 text-[#292A2E] placeholder:text-[#666870] hover:border-[#9CA3AF] focus-visible:border-[#1868DB] focus-visible:ring-2 focus-visible:ring-[#1868DB]/25 focus-visible:outline-none"
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => onChangeQuery("")}
                aria-label="Hapus kata kunci"
                className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[#575962] hover:bg-[#F7F8FA] hover:text-[#292A2E] cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
          <Button
            type="submit"
            variant="primary"
            disabled={isSearching || !query.trim()}
            className="h-12 px-7"
          >
            {isSearching ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Mencari...</span>
              </>
            ) : (
              <span>Cari</span>
            )}
          </Button>
        </form>

        {/* Quiet Telemetry Line */}
        <p className="caption mt-2.5 font-mono text-[#575962] tabular-nums">
          Persona: <span className="text-[#292A2E]">{activePersona.name}</span> ({activePersona.unitCode}) · Qdrant Hybrid (RRF) · Scope aktif: {activeScopeCount}/{totalPublishedCount} dokumen
        </p>
      </div>

      {/* Loading State */}
      {isSearching && (
        <div
          role="status"
          aria-live="polite"
          className="space-y-4 border-t border-[#E5E7EB] pt-5"
        >
          <div className="flex items-center gap-2 text-[#575962]">
            <Loader2 className="h-4 w-4 animate-spin text-[#1868DB]" aria-hidden="true" />
            <span className="body-sm">
              Menjalankan pencarian hibrida (dense + BM25 RRF) di Qdrant Cloud...
            </span>
          </div>
          <div className="space-y-3" aria-hidden="true">
            <div className="rounded-[8px] border border-[#E5E7EB] bg-[#FFFFFF] p-4 space-y-2.5">
              <div className="h-4 w-1/3 rounded bg-[#F7F8FA] motion-safe:animate-pulse" />
              <div className="h-3 w-full rounded bg-[#F7F8FA] motion-safe:animate-pulse" />
              <div className="h-3 w-5/6 rounded bg-[#F7F8FA] motion-safe:animate-pulse" />
            </div>
            <div className="rounded-[8px] border border-[#E5E7EB] bg-[#FFFFFF] p-4 space-y-2.5">
              <div className="h-4 w-1/4 rounded bg-[#F7F8FA] motion-safe:animate-pulse" />
              <div className="h-3 w-11/12 rounded bg-[#F7F8FA] motion-safe:animate-pulse" />
              <div className="h-3 w-2/3 rounded bg-[#F7F8FA] motion-safe:animate-pulse" />
            </div>
          </div>
        </div>
      )}

      {/* Error State */}
      {searchError && !isSearching && (
        <Card className="border-[#D04437] bg-[#FEF2F1]">
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-[#B42318]"
              aria-hidden="true"
            />
            <div>
              <p className="label-md text-[#B42318]">Pencarian gagal dijalankan</p>
              <p className="body-sm mt-0.5 text-[#292A2E]">{searchError}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Results Area */}
      {hasSearched && !isSearching && !searchError && (
        <div className="space-y-4">
          {/* Metrics Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
              <span className="label-md text-[#292A2E] tabular-nums">
                {results.length} hasil teratas
              </span>
              <span className="text-[#666870]" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-[#575962]">
                {latencyMs} ms
              </span>
              <span className="text-[#666870]" aria-hidden="true">·</span>
              <span className="text-[#575962] tabular-nums">
                Scope {activeScopeCount}/{totalPublishedCount} dokumen published
              </span>
            </div>

            {querySpec && (
              <Button
                variant="tertiary"
                size="compact"
                onClick={() => onInspectQuery(null)}
                className="border border-[#D1D5DB]"
              >
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Inspeksi Qdrant Query</span>
              </Button>
            )}
          </div>

          {/* Zero-Match / Empty Scope */}
          {results.length === 0 ? (
            <Card muted>
              <div className="space-y-3 py-1">
                <div>
                  <p className="label-lg text-[#292A2E]">
                    Informasi tidak ditemukan pada cakupan dokumen aktif
                  </p>
                  <p className="body-sm mt-1 text-[#575962]">
                    {emptyScope
                      ? "Tidak ada dokumen yang dicentang pada Dynamic Scope. Aktifkan minimal satu dokumen Published untuk menjalankan pencarian di Qdrant."
                      : "Kueri tidak memiliki potongan dokumen yang memenuhi ambang relevansi pada cakupan aktif. Periksa apakah project terkait sudah dicentang atau apakah dokumen target masih berstatus Draft."}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {activeScopeCount < totalPublishedCount && (
                    <Button
                      variant="primary"
                      size="compact"
                      onClick={onSelectAllScope}
                    >
                      Pilih Semua Dokumen Published ({totalPublishedCount})
                    </Button>
                  )}
                  <Button
                    variant="secondary"
                    size="compact"
                    onClick={onGoToKnowledgeBase}
                  >
                    Buka Knowledge Base
                  </Button>
                </div>
              </div>
            </Card>
          ) : (
            <div className="space-y-4">
              {results.map((item) => (
                <SearchResultCard
                  key={item.pointId}
                  item={item}
                  onOpenDocument={onOpenDocument}
                  onInspectQuery={(selected) => onInspectQuery(selected)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Initial State: Example Queries + Real Workspace Index Summary */}
      {!hasSearched && !isSearching && (
        <div className="space-y-5 border-t border-[#E5E7EB] pt-5">
          <div>
            <h2 className="label-md text-[#292A2E]">
              Contoh kueri untuk dicoba
            </h2>
            <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
              {EXAMPLE_QUERIES.map((item) => (
                <button
                  key={item.query}
                  type="button"
                  onClick={() => {
                    onChangeQuery(item.query);
                    onSubmitSearch(item.query);
                  }}
                  className="group flex flex-col items-start justify-between rounded-[8px] border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 py-3 text-left transition-colors hover:border-[#1868DB] hover:bg-[#EDF4FF]/35 cursor-pointer"
                >
                  <span className="label-md text-[#292A2E] group-hover:text-[#1559BC]">
                    &ldquo;{item.query}&rdquo;
                  </span>
                  <span className="caption mt-1 text-[#575962]">
                    {item.note}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[#E5E7EB] bg-[#F7F8FA] px-4 py-3">
            <p className="caption text-[#575962]">
              Indeks terotorisasi: <strong className="font-medium text-[#292A2E] tabular-nums">{totalPublishedCount} dokumen published</strong> ({totalPublishedChunks} chunks di Qdrant, {projectCount} space){activePersona.role !== "member" && draftCount > 0 ? ` · ${draftCount} draft terisolasi` : ""}.
            </p>
            <p className="caption text-[#575962]">
              Hasil difilter otomatis sesuai izin unit kerja di Qdrant.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
