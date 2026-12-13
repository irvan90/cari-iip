"use client";

import React from "react";
import { Code2, ExternalLink, FileCode, FileText } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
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
  return (
    <Card className="transition-colors hover:border-[#1868DB]/45">
      {/* Header Metadata */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E7EB] pb-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Chip variant="primary">#{item.rank}</Chip>
            <Chip variant="neutral">{item.projectName}</Chip>
            <Chip variant="outline">
              {item.docFormat === "postman" ? (
                <FileCode className="h-3.5 w-3.5 text-[#1868DB]" />
              ) : (
                <FileText className="h-3.5 w-3.5 text-[#292A2E]/70" />
              )}
              <span>{formatBadgeLabel(item.docFormat)}</span>
            </Chip>
          </div>

          <h3 className="label-lg mt-2 text-[#292A2E]">{item.docTitle}</h3>
          <p className="body-sm mt-0.5 text-[#1868DB]">
            Bagian: {item.sectionTitle}
          </p>
        </div>

        <div className="shrink-0">
          <Chip variant="neutral" title="Reciprocal Rank Fusion (RRF) Hybrid Score">
            Skor RRF: {item.score.toFixed(4)}
          </Chip>
        </div>
      </div>

      {/* Contextual Chunk Body */}
      <div className="mt-3 max-h-[340px] overflow-y-auto pr-1">
        <MarkdownContent content={item.rawContent} />
      </div>

      {/* Footer Actions */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] pt-3">
        <span className="caption truncate text-[#292A2E]/60">
          {item.contextHeader}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="tertiary"
            size="compact"
            onClick={() => onInspectQuery(item)}
            className="border border-[#E5E7EB]"
          >
            <Code2 className="h-3.5 w-3.5" />
            <span>Inspeksi Qdrant Query</span>
          </Button>
          <Button
            variant="secondary"
            size="compact"
            onClick={() => onOpenDocument(item.docId, item.sectionTitle)}
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Buka Dokumen Lengkap</span>
          </Button>
        </div>
      </div>
    </Card>
  );
}
