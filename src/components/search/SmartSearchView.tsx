"use client";

import React from "react";
import {
  AlertCircle,
  Code2,
  Database,
  Filter,
  Loader2,
  Search,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Input } from "@/components/ui/Input";
import { SearchResultCard } from "@/components/search/SearchResultCard";
import type { QdrantQuerySpec, SearchResultItem } from "@/lib/types";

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
  onOpenMobileScope: () => void;
  onOpenDocument: (docId: string, sectionTitle: string) => void;
  onInspectQuery: (item: SearchResultItem | null) => void;
}

const QUICK_PROMPTS = [
  "cara bayar pakai QR",
  "gimana cara kirim notifikasi kalau merchant timeout?",
  "bagaimana jika koneksi database penuh?",
  "10.24.10.15",
  "cara simulasi status paid di staging",
  "migrasi kafka v3",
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
  onOpenMobileScope,
  onOpenDocument,
  onInspectQuery,
}: SmartSearchViewProps) {
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 md:px-8 md:py-8">
      {/* Header & Search Panel */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Chip variant="primary">
              <Database className="h-3.5 w-3.5" />
              <span>Real Hybrid Vector Search · Tanpa LLM</span>
            </Chip>
            <Chip variant="neutral">
              multilingual-e5-small + qdrant/bm25 · RRF
            </Chip>
          </div>

          <Button
            variant="secondary"
            size="compact"
            onClick={onOpenMobileScope}
            className="lg:hidden"
          >
            <Filter className="h-3.5 w-3.5" />
            <span>Scope ({activeScopeCount})</span>
          </Button>
        </div>

        <h1 className="headline-sm mt-3 text-[#292A2E]">
          Pencarian Pengetahuan Kontekstual
        </h1>
        <p className="body-sm mt-1 text-[#292A2E]/75">
          Cari dokumentasi teknis lintas project dengan bahasa alami (Indonesia/Inggris) maupun kode presisi seperti IP server dan header API — 0% halusinasi.
        </p>

        {/* Search Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmitSearch();
          }}
          className="mt-4 flex flex-col gap-2 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#292A2E]/50" />
            <Input
              value={query}
              onChange={(e) => onChangeQuery(e.target.value)}
              placeholder="Contoh: gimana cara kirim notifikasi kalau merchant timeout?"
              className="pl-9"
              aria-label="Pertanyaan atau kata kunci pencarian"
            />
          </div>
          <Button
            type="submit"
            variant="primary"
            disabled={isSearching || !query.trim()}
          >
            {isSearching ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Mencari...</span>
              </>
            ) : (
              <span>Cari</span>
            )}
          </Button>
        </form>

        {/* Quick Prompts */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="caption text-[#292A2E]/65">Coba cepat:</span>
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => {
                onChangeQuery(prompt);
                onSubmitSearch(prompt);
              }}
              className="label-sm rounded-full border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-1 text-[#292A2E] hover:border-[#1868DB] hover:text-[#1868DB] transition-colors cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Error State */}
      {searchError && (
        <Card className="border-[#D04437] bg-[#D04437]/5">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#D04437]" />
            <div>
              <p className="label-md text-[#D04437]">Pencarian gagal dijalankan</p>
              <p className="body-sm mt-0.5 text-[#292A2E]">{searchError}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Results Area */}
      {hasSearched && !isSearching && !searchError && (
        <div className="space-y-4">
          {/* Metrics Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="label-md text-[#292A2E]">
                {results.length} hasil teratas
              </span>
              <Chip variant="neutral">{latencyMs} ms</Chip>
              <Chip variant="outline">
                Scope: {activeScopeCount}/{totalPublishedCount} dokumen published
              </Chip>
            </div>

            {querySpec && (
              <Button
                variant="tertiary"
                size="compact"
                onClick={() => onInspectQuery(null)}
                className="border border-[#E5E7EB]"
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>Inspeksi Qdrant Query</span>
              </Button>
            )}
          </div>

          {/* Zero-Match / Empty Scope */}
          {results.length === 0 ? (
            <Card muted>
              <div className="space-y-2 py-2">
                <p className="label-lg text-[#292A2E]">
                  Informasi tidak ditemukan pada cakupan dokumen aktif
                </p>
                <p className="body-sm text-[#292A2E]/75">
                  {emptyScope
                    ? "Tidak ada dokumen yang dicentang pada Dynamic Scope di sidebar kiri. Pilih minimal satu dokumen Published untuk menjalankan pencarian Qdrant."
                    : "Kueri tidak memiliki potongan dokumen yang memenuhi ambang relevansi pada cakupan aktif. Periksa apakah project terkait sudah dicentang di Dynamic Scope atau apakah dokumen target masih berstatus Draft."}
                </p>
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

      {/* Initial Empty State + Phase 2 Roadmap Note */}
      {!hasSearched && !isSearching && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <h2 className="label-lg text-[#292A2E]">
              Mengapa Pencarian Hibrida Tanpa LLM?
            </h2>
            <p className="body-sm mt-1.5 text-[#292A2E]/75">
              Setiap kueri dijalankan paralel di Qdrant Cloud memakai vector semantik{" "}
              <code className="rounded-[4px] border border-[#E5E7EB] bg-[#F7F8FA] px-1 text-[12px]">
                intfloat/multilingual-e5-small
              </code>{" "}
              dan skor leksikal{" "}
              <code className="rounded-[4px] border border-[#E5E7EB] bg-[#F7F8FA] px-1 text-[12px]">
                qdrant/bm25
              </code>{" "}
              lalu digabung dengan Reciprocal Rank Fusion (RRF). Hasil selalu bersumber dari teks asli tanpa risiko halusinasi.
            </p>
          </Card>

          <Card muted>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#1868DB]" />
              <h2 className="label-lg text-[#292A2E]">
                Pratinjau Roadmap Fase 2
              </h2>
            </div>
            <p className="body-sm mt-1.5 text-[#292A2E]/75">
              Ringkasan jawaban naratif (RAG + LLM) dan auto-sync Git webhook sengaja ditunda ke Fase 2 agar validasi akurasi retrieval & tata kelola keamanan terbukti lebih dulu dengan biaya token nol.
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}
