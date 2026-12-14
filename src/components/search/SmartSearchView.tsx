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
    note: "Bureau SAQ (Share Level: Group Teknologi GRP-TECH)",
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
            <h1 className="headline-sm text-[#18181B]">
              Pencarian Pengetahuan Kontekstual
            </h1>
            <p className="body-sm mt-1.5 max-w-2xl text-[#52525B]">
              Cari dokumentasi teknis dan kebijakan lintas unit kerja dengan bahasa alami maupun string presisi seperti IP server dan header API. Setiap hasil menampilkan potongan teks asli lengkap dengan sumber dokumen dan unit pemilik.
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
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#52525B]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => onChangeQuery(e.target.value)}
              placeholder="Cari dokumen, IP server, API, atau aturan kerja..."
              aria-label="Pertanyaan atau kata kunci pencarian"
              className="body-md h-12 w-full rounded-[6px] border border-[#CFD4DC] bg-[#FFFFFF] pl-10 pr-10 text-[#18181B] placeholder:text-[#65656F] shadow-[0_1px_2px_rgba(24,24,27,0.05)] hover:border-[#9CA3AF] focus-visible:border-[#0066AE] focus-visible:ring-2 focus-visible:ring-[#0066AE]/25 focus-visible:outline-none"
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => onChangeQuery("")}
                aria-label="Hapus kata kunci"
                className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-[6px] text-[#52525B] hover:bg-[#F6F7F9] hover:text-[#18181B] cursor-pointer"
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
        <p className="caption mt-2.5 font-mono text-[#52525B] tabular-nums">
          Persona: <span className="text-[#18181B]">{activePersona.name}</span> ({activePersona.unitCode}) · Qdrant Hybrid (RRF) · Scope aktif: {activeScopeCount}/{totalPublishedCount} dokumen
        </p>
      </div>

      {/* Loading State */}
      {isSearching && (
        <div
          role="status"
          aria-live="polite"
          className="space-y-4 border-t border-[#E4E6EB] pt-5"
        >
          <div className="flex items-center gap-2 text-[#52525B]">
            <Loader2 className="h-4 w-4 animate-spin text-[#0066AE]" aria-hidden="true" />
            <span className="body-sm">
              Menjalankan pencarian hibrida (dense + BM25 RRF) di Qdrant Cloud...
            </span>
          </div>
          <div className="space-y-3" aria-hidden="true">
            <div className="rounded-[8px] border border-[#E4E6EB] bg-[#FFFFFF] p-4 space-y-2.5">
              <div className="h-4 w-1/3 rounded bg-[#F6F7F9] motion-safe:animate-pulse" />
              <div className="h-3 w-full rounded bg-[#F6F7F9] motion-safe:animate-pulse" />
              <div className="h-3 w-5/6 rounded bg-[#F6F7F9] motion-safe:animate-pulse" />
            </div>
            <div className="rounded-[8px] border border-[#E4E6EB] bg-[#FFFFFF] p-4 space-y-2.5">
              <div className="h-4 w-1/4 rounded bg-[#F6F7F9] motion-safe:animate-pulse" />
              <div className="h-3 w-11/12 rounded bg-[#F6F7F9] motion-safe:animate-pulse" />
              <div className="h-3 w-2/3 rounded bg-[#F6F7F9] motion-safe:animate-pulse" />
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
              <p className="body-sm mt-0.5 text-[#18181B]">{searchError}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Results Area */}
      {hasSearched && !isSearching && !searchError && (
        <div className="space-y-4">
          {/* Metrics Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E6EB] pb-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
              <span className="label-md text-[#18181B] tabular-nums">
                {results.length} hasil teratas
              </span>
              <span className="text-[#65656F]" aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-[#52525B]">
                {latencyMs} ms
              </span>
              <span className="text-[#65656F]" aria-hidden="true">·</span>
              <span className="text-[#52525B] tabular-nums">
                Scope {activeScopeCount}/{totalPublishedCount} dokumen published
              </span>
            </div>

            {querySpec && (
              <Button
                variant="tertiary"
                size="compact"
                onClick={() => onInspectQuery(null)}
                className="border border-[#CFD4DC]"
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
                  <p className="label-lg text-[#18181B]">
                    Informasi tidak ditemukan pada cakupan dokumen aktif
                  </p>
                  <p className="body-sm mt-1 text-[#52525B]">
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
        <div className="space-y-5 border-t border-[#E4E6EB] pt-5">
          <div>
            <h2 className="label-md text-[#18181B]">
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
                  className="group tactile-card flex flex-col items-start justify-between rounded-[8px] border border-[#E4E6EB] bg-[#FFFFFF] px-3.5 py-3 text-left hover:border-[#0066AE] hover:bg-[#EBF4FB]/35 cursor-pointer"
                >
                  <span className="label-md text-[#18181B] group-hover:text-[#00528C]">
                    &ldquo;{item.query}&rdquo;
                  </span>
                  <span className="caption mt-1 text-[#52525B]">
                    {item.note}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[#E4E6EB] bg-[#F6F7F9] px-4 py-3">
            <p className="caption text-[#52525B]">
              Indeks terotorisasi: <strong className="font-medium text-[#18181B] tabular-nums">{totalPublishedCount} dokumen published</strong> ({totalPublishedChunks} chunks di Qdrant, {projectCount} space){activePersona.role !== "member" && draftCount > 0 ? ` · ${draftCount} draft terisolasi` : ""}.
            </p>
            <p className="caption text-[#52525B]">
              Hasil difilter otomatis sesuai izin unit kerja di Qdrant.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
