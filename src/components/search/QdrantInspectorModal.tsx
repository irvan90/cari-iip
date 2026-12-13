"use client";

import React from "react";
import { Chip } from "@/components/ui/Chip";
import { Modal } from "@/components/ui/Modal";
import type { QdrantQuerySpec, SearchResultItem } from "@/lib/types";

interface QdrantInspectorModalProps {
  open: boolean;
  onClose: () => void;
  queryText: string;
  latencyMs: number;
  querySpec: QdrantQuerySpec | null;
  focusedItem: SearchResultItem | null;
}

export function QdrantInspectorModal({
  open,
  onClose,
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
        {/* Metrics Summary */}
        <div className="flex flex-wrap items-center gap-2">
          <Chip variant="primary">Latensi Qdrant: {latencyMs} ms</Chip>
          <Chip variant="neutral">
            Fusion: {querySpec?.fusion ?? "rrf"} (Reciprocal Rank Fusion)
          </Chip>
          <Chip variant="outline">
            Dense: {querySpec?.denseModel ?? "intfloat/multilingual-e5-small"}
          </Chip>
          <Chip variant="outline">
            Sparse: {querySpec?.sparseModel ?? "qdrant/bm25"}
          </Chip>
        </div>

        {/* Query & Context Header */}
        <div className="rounded-[8px] border border-[#E5E7EB] bg-[#F7F8FA] p-3">
          <p className="label-sm text-[#292A2E]">Query Pengguna:</p>
          <p className="body-sm mt-1 text-[#292A2E] font-mono">
            &ldquo;{queryText}&rdquo;
          </p>
          {focusedItem && (
            <div className="mt-3 border-t border-[#E5E7EB] pt-2.5">
              <p className="label-sm text-[#292A2E]">
                Contextual Header Chunk Terpilih (#{focusedItem.rank} · Skor RRF{" "}
                {focusedItem.score.toFixed(4)}):
              </p>
              <p className="caption mt-1 text-[#1868DB] font-mono break-all">
                {focusedItem.contextHeader}
              </p>
            </div>
          )}
        </div>

        {/* Applied Payload Filter */}
        <div>
          <p className="label-md text-[#292A2E]">
            Payload Filter Aktif (Dynamic Scope + Isolasi Draft)
          </p>
          <pre className="mt-1.5 overflow-x-auto rounded-[4px] border border-[#E5E7EB] bg-[#292A2E] p-3 text-[12px] leading-5 text-[#FFFFFF]">
            {JSON.stringify(querySpec?.appliedFilter ?? {}, null, 2)}
          </pre>
        </div>

        {/* Full Hybrid Prefetch Spec */}
        <div>
          <p className="label-md text-[#292A2E]">
            Strategi Hybrid Prefetch + Fusion (Query API)
          </p>
          <pre className="mt-1.5 overflow-x-auto rounded-[4px] border border-[#E5E7EB] bg-[#F7F8FA] p-3 text-[12px] leading-5 text-[#292A2E]">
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
