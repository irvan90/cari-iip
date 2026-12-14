"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Lock, Share2, X } from "lucide-react";
import { Chip } from "@/components/ui/Chip";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { formatVisibilitySummary } from "@/lib/org-access";
import type { DocumentRecord, OrgUnitRecord, ProjectRecord } from "@/lib/types";

interface DocumentViewerDrawerProps {
  document: DocumentRecord | null;
  project: ProjectRecord | null;
  orgUnits: OrgUnitRecord[];
  highlightSection?: string | null;
  onClose: () => void;
}

interface ParsedSection {
  title: string;
  body: string;
}

function splitSectionsForViewer(content: string): ParsedSection[] {
  const lines = content.split(/\r?\n/);
  const sections: ParsedSection[] = [];
  let currentTitle = "Ringkasan";
  let buffer: string[] = [];

  const flush = () => {
    const body = buffer.join("\n").trim();
    if (body) {
      sections.push({ title: currentTitle, body });
    }
    buffer = [];
  };

  for (const line of lines) {
    const h2 = /^##\s+(.+)$/.exec(line);
    if (h2) {
      flush();
      currentTitle = h2[1].trim();
      buffer.push(line);
      continue;
    }
    buffer.push(line);
  }
  flush();

  return sections.length > 0 ? sections : [{ title: "Dokumen", body: content }];
}

export function DocumentViewerDrawer({
  document,
  project,
  orgUnits,
  highlightSection,
  onClose,
}: DocumentViewerDrawerProps) {
  const highlightRef = useRef<HTMLDivElement | null>(null);

  const sections = useMemo(() => {
    if (!document) return [];
    return splitSectionsForViewer(document.content);
  }, [document]);

  const normalizedTarget = useMemo(() => {
    if (!highlightSection) return null;
    // Strip part suffix like " (1/2)"
    return highlightSection.replace(/\s*\(\d+\/\d+\)$/, "").toLowerCase();
  }, [highlightSection]);

  useEffect(() => {
    if (!document) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [document, onClose]);

  useEffect(() => {
    if (document && normalizedTarget && highlightRef.current) {
      const timer = setTimeout(() => {
        highlightRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 120);
      return () => clearTimeout(timer);
    }
  }, [document, normalizedTarget]);

  if (!document) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#18181B]/40"
      role="dialog"
      aria-modal="true"
      aria-label={document.title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-full w-full max-w-3xl flex-col border-l border-[#E4E6EB] bg-[#FFFFFF] shadow-[0_12px_32px_rgba(24, 24, 27,0.16)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#E4E6EB] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#52525B]">
              {(() => {
                const ownerUnit = orgUnits.find(
                  (u) => u.id === document.ownerUnitId
                );
                return ownerUnit ? (
                  <>
                    <span className="rounded-[4px] border border-[#CFD4DC] bg-[#F6F7F9] px-1.5 py-0.5 font-mono text-[10.5px] text-[#52525B]">
                      {ownerUnit.name}
                    </span>
                    <span aria-hidden="true">·</span>
                  </>
                ) : null;
              })()}
              {project && (
                <>
                  <span className="label-sm text-[#18181B]">{project.name}</span>
                  <span aria-hidden="true">·</span>
                </>
              )}
              <Chip variant="outline" shape="tag" className="py-0.5 text-[11px]">
                <Share2 className="h-3 w-3 text-[#52525B]" aria-hidden="true" />
                <span>{formatVisibilitySummary(document, orgUnits)}</span>
              </Chip>
              <span aria-hidden="true">·</span>
              <span>
                {document.format === "postman"
                  ? "Postman JSON"
                  : document.format === "pdf"
                  ? "PDF"
                  : "Markdown"}
              </span>
              <span aria-hidden="true">·</span>
              {document.status === "draft" ? (
                <Chip variant="outline">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  <span>Draft</span>
                </Chip>
              ) : (
                <Chip variant="primary">
                  <span className="tabular-nums">Published · {document.chunkCount} chunks</span>
                </Chip>
              )}
            </div>
            <h2 className="headline-sm mt-2 break-words [overflow-wrap:anywhere] text-[#18181B]">
              {document.title}
            </h2>
            <p className="caption mt-1 text-[#52525B]">
              Penulis: {document.author} · Terakhir diperbarui{" "}
              {new Date(document.updatedAt).toLocaleString("id-ID", {
                dateStyle: "medium",
                timeStyle: "short",
              })}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dokumen"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[6px] text-[#52525B] hover:bg-[#F6F7F9] hover:text-[#18181B] active:bg-[#ECEEF1] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5 sm:px-6">
          {sections.map((section, idx) => {
            const isMatch =
              Boolean(normalizedTarget) &&
              section.title.toLowerCase() === normalizedTarget;

            return (
              <div
                key={`${section.title}-${idx}`}
                ref={isMatch ? highlightRef : undefined}
                className={
                  isMatch
                    ? "rounded-[8px] border border-[#0066AE]/45 border-l-4 border-l-[#0066AE] bg-[#F6F7F9] p-4"
                    : "rounded-[8px] p-1"
                }
              >
                {isMatch && (
                  <div className="mb-2">
                    <Chip variant="primary">Bagian Terkait Hasil Pencarian</Chip>
                  </div>
                )}
                <MarkdownContent content={section.body} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
