"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp, Code2, ExternalLink, FileCode, FileText, Share2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { VISIBILITY_LEVEL_LABEL } from "@/lib/org-access";
import type { SearchResultItem } from "@/lib/types";

interface SearchResultCardProps {
  item: SearchResultItem;
  onOpenDocument: (docId: string, sectionTitle: string) => void;
  onInspectQuery: (item: SearchResultItem) => void;
}

function formatBadgeLabel(format: SearchResultItem["docFormat"]): string {
  switch (format) {
    case "postman":
      return "Postman JSON";
    case "pdf":
      return "PDF";
    case "markdown":
    default:
      return "Markdown";
  }
}

export function SearchResultCard({
  item,
  onOpenDocument,
  onInspectQuery,
}: SearchResultCardProps) {
  const isLongChunk =
    item.rawContent.length > 720 || item.rawContent.split("\n").length > 14;
  const [expanded, setExpanded] = useState(!isLongChunk);
  const isTopMatch = item.rank === 1;

  return (
    <Card
      className={`transition-colors hover:border-[#9CA3AF] ${
        isTopMatch ? "border-l-[3px] border-l-[#0066AE]" : ""
      }`}
    >
      {/* Header Metadata */}
      <div className="flex flex-col gap-2 border-b border-[#E4E6EB] pb-3 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
        <div className="min-w-0 sm:flex-1">
          <div className="flex flex-wrap items-center gap-2 text-[12px]">
            <span
              className={`font-mono font-medium tabular-nums ${
                isTopMatch ? "text-[#00528C]" : "text-[#52525B]"
              }`}
            >
              #{String(item.rank).padStart(2, "0")}
            </span>
            <span className="text-[#65656F]" aria-hidden="true">·</span>
            {item.ownerUnitName && (
              <>
                <span className="font-medium text-[#18181B]">
                  {item.ownerUnitName}
                </span>
                <span className="text-[#65656F]" aria-hidden="true">·</span>
              </>
            )}
            <span className="label-sm text-[#18181B]">{item.projectName}</span>
            <Chip variant="outline" shape="tag" className="py-0.5 text-[11px]">
              <Share2 className="h-3 w-3 text-[#52525B]" aria-hidden="true" />
              <span>{VISIBILITY_LEVEL_LABEL[item.visibilityLevel] ?? item.visibilityLevel}</span>
            </Chip>
            <Chip variant="outline" shape="tag" className="py-0.5 text-[11.5px]">
              {item.docFormat === "postman" ? (
                <FileCode className="h-3 w-3 text-[#0066AE]" aria-hidden="true" />
              ) : (
                <FileText className="h-3 w-3 text-[#52525B]" aria-hidden="true" />
              )}
              <span>{formatBadgeLabel(item.docFormat)}</span>
            </Chip>
          </div>

          <h3 className="label-lg mt-2 break-words text-[#18181B]" title={item.docTitle}>
            {item.docTitle.replace(/_/g, "_\u200B")}
          </h3>
          <p className="body-sm mt-0.5 break-words [overflow-wrap:anywhere] text-[#00528C]">
            Bagian: {item.sectionTitle}
          </p>
        </div>

        <div className="shrink-0 text-right">
          <span
            title="Reciprocal Rank Fusion (RRF) Hybrid Score"
            className="inline-flex items-center rounded-[6px] border border-[#E4E6EB] bg-[#F6F7F9] px-2.5 py-1 font-mono text-[12px] font-medium tabular-nums text-[#18181B]"
          >
            RRF {item.score.toFixed(4)}
          </span>
        </div>
      </div>

      {/* Contextual Chunk Body (no nested scroll trap) */}
      <div className="relative mt-3">
        <div className={!expanded ? "max-h-[280px] overflow-hidden" : ""}>
          <MarkdownContent content={item.rawContent} />
        </div>
        {isLongChunk && !expanded && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#FFFFFF] to-transparent"
          />
        )}
      </div>

      {isLongChunk && (
        <div className="mt-2">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-expanded={expanded}
            className="label-sm inline-flex items-center gap-1 text-[#00528C] hover:underline cursor-pointer"
          >
            {expanded ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ringkas potongan</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Tampilkan seluruh potongan</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Footer Actions */}
      <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-[#E4E6EB] pt-3">
        <Button
          variant="tertiary"
          size="compact"
          onClick={() => onInspectQuery(item)}
          className="border border-[#CFD4DC]"
        >
          <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Inspeksi Chunk</span>
        </Button>
        <Button
          variant="secondary"
          size="compact"
          onClick={() => onOpenDocument(item.docId, item.sectionTitle)}
        >
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Buka Dokumen Lengkap</span>
        </Button>
      </div>
    </Card>
  );
}
