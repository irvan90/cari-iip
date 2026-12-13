"use client";

import React from "react";
import { Modal } from "@/components/ui/Modal";
import type { DemoPersona, QdrantQuerySpec, SearchResultItem } from "@/lib/types";

interface QdrantInspectorModalProps {
  open: boolean;
  onClose: () => void;
  activePersona: DemoPersona;
  queryText: string;
  latencyMs: number;
  querySpec: QdrantQuerySpec | null;
  focusedItem: SearchResultItem | null;
}

export function QdrantInspectorModal({
  open,
  onClose,
  activePersona,
  queryText,
  latencyMs,
  querySpec,
  focusedItem,
}: QdrantInspectorModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Inspeksi Qdrant Hybrid Query"
      subtitle="Pembuktian teknis eksekusi Real Hybrid Vector Search + Payload Filter pada Qdrant Cloud"
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-4">
        {/* Metrics Summary Grid */}
        <dl className="grid grid-cols-2 gap-3 rounded-[8px] border border-[#E5E7EB] bg-[#F7F8FA] p-3.5 sm:grid-cols-4">
          <div>
            <dt className="caption text-[#575962]">Latensi Qdrant</dt>
            <dd className="label-md mt-0.5 font-mono tabular-nums text-[#1559BC]">
              {latencyMs} ms
            </dd>
          </div>
          <div>
            <dt className="caption text-[#575962]">Fusion</dt>
            <dd className="label-md mt-0.5 font-mono text-[#292A2E]">
              {(querySpec?.fusion ?? "rrf").toUpperCase()}
            </dd>
          </div>
          <div>
            <dt className="caption text-[#575962]">Dense Model</dt>
            <dd className="caption mt-0.5 truncate font-mono text-[#292A2E]" title={querySpec?.denseModel ?? "intfloat/multilingual-e5-small"}>
              {querySpec?.denseModel ?? "intfloat/multilingual-e5-small"}
            </dd>
          </div>
          <div>
            <dt className="caption text-[#575962]">Sparse Model</dt>
            <dd className="caption mt-0.5 truncate font-mono text-[#292A2E]" title={querySpec?.sparseModel ?? "qdrant/bm25"}>
              {querySpec?.sparseModel ?? "qdrant/bm25"}
            </dd>
          </div>
        </dl>

        {/* Query & Context Header */}
        <div className="rounded-[8px] border border-[#E5E7EB] bg-[#FFFFFF] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="label-sm text-[#575962]">Query Pengguna</p>
            <span className="rounded-[4px] border border-[#D1D5DB] bg-[#F7F8FA] px-2 py-0.5 font-mono text-[11px] text-[#292A2E]">
              Persona: {activePersona.name} ({activePersona.unitCode})
            </span>
          </div>
          <p className="body-sm mt-1 font-mono text-[#292A2E]">
            &ldquo;{queryText}&rdquo;
          </p>
          {focusedItem && (
            <div className="mt-3 border-t border-[#E5E7EB] pt-2.5">
              <p className="label-sm text-[#575962]">
                Contextual Header Chunk Terpilih (#{focusedItem.rank} · Skor RRF{" "}
                <span className="font-mono tabular-nums">{focusedItem.score.toFixed(4)}</span>)
              </p>
              <p className="caption mt-1 break-all font-mono text-[#1559BC]">
                {focusedItem.contextHeader}
              </p>
            </div>
          )}
        </div>

        {/* Applied Payload Filter */}
        <div>
          <p className="label-md text-[#292A2E]">
            Payload Filter Aktif (Dynamic Scope + Enterprise Unit ACL + Isolasi Draft)
          </p>
          <p className="caption mt-0.5 text-[#575962]">
            Filter <code>allowedUnitIds</code> diterapkan langsung di Qdrant untuk mencegah kebocoran dokumen lintas unit.
          </p>
          <pre className="mt-1.5 overflow-x-auto rounded-[6px] border border-[#E5E7EB] bg-[#292A2E] p-3 text-[12px] leading-5 text-[#FFFFFF]">
            {JSON.stringify(querySpec?.appliedFilter ?? {}, null, 2)}
          </pre>
        </div>

        {/* Full Hybrid Prefetch Spec */}
        <div>
          <p className="label-md text-[#292A2E]">
            Strategi Hybrid Prefetch + Fusion (Query API)
          </p>
          <pre className="mt-1.5 overflow-x-auto rounded-[6px] border border-[#E5E7EB] bg-[#F7F8FA] p-3 text-[12px] leading-5 text-[#292A2E]">
            {JSON.stringify(
              querySpec
                ? {
                    collection: querySpec.collection,
                    prefetch: [
                      {
                        using: "dense",
                        model: querySpec.denseModel,
                        score_threshold: querySpec.denseScoreThreshold,
                        limit: querySpec.prefetchLimit,
                        filter: querySpec.appliedFilter,
                      },
                      {
                        using: "bm25",
                        model: querySpec.sparseModel,
                        limit: querySpec.prefetchLimit,
                        filter: querySpec.appliedFilter,
                      },
                    ],
                    query: { fusion: querySpec.fusion },
                    limit: querySpec.finalLimit,
                    with_payload: true,
                  }
                : {},
              null,
              2
            )}
          </pre>
        </div>
      </div>
    </Modal>
  );
}
