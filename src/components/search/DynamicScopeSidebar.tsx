"use client";

import React from "react";
import { CheckSquare, FileCode, FileText, Lock, Square, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import type { DocumentRecord, ProjectColor, ProjectRecord, UserRole } from "@/lib/types";

interface DynamicScopeSidebarProps {
  projects: ProjectRecord[];
  documents: DocumentRecord[];
  selectedDocIds: string[];
  onToggleDoc: (docId: string) => void;
  onToggleProject: (projectId: string, publishedDocIds: string[]) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
  role: UserRole;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function projectDotColor(color: ProjectColor): string {
  switch (color) {
    case "primary":
      return "bg-[#1868DB]";
    case "neutral":
      return "bg-[#292A2E]";
    case "muted":
    default:
      return "bg-[#9CA3AF]";
  }
}

function FormatIcon({ format }: { format: DocumentRecord["format"] }) {
  if (format === "postman") {
    return <FileCode className="h-3.5 w-3.5 shrink-0 text-[#1868DB]" />;
  }
  return <FileText className="h-3.5 w-3.5 shrink-0 text-[#292A2E]/65" />;
}

export function DynamicScopeSidebar({
  projects,
  documents,
  selectedDocIds,
  onToggleDoc,
  onToggleProject,
  onSelectAll,
  onClearAll,
  role,
  mobileOpen,
  onCloseMobile,
}: DynamicScopeSidebarProps) {
  const publishedDocs = documents.filter((d) => d.status === "published");
  const selectedSet = new Set(selectedDocIds);
  const activeCount = publishedDocs.filter((d) => selectedSet.has(d.id)).length;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#FFFFFF]">
      {/* Header */}
      <div className="border-b border-[#E5E7EB] p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="label-lg text-[#292A2E]">Dynamic Scope</h2>
            <p className="caption mt-0.5 text-[#292A2E]/70">
              {activeCount} dari {publishedDocs.length} dokumen aktif di filter Qdrant
            </p>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#292A2E]/70 hover:bg-[#F7F8FA] lg:hidden cursor-pointer"
            aria-label="Tutup panel scope"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <Button
            variant="secondary"
            size="compact"
            onClick={onSelectAll}
            className="flex-1"
          >
            Pilih Semua
          </Button>
          <Button
            variant="tertiary"
            size="compact"
            onClick={onClearAll}
            className="flex-1 border border-[#E5E7EB]"
          >
            Reset Scope
          </Button>
        </div>
      </div>

      {/* Project -> Documents Tree */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {projects.map((project) => {
          const projectDocs = documents.filter((d) => {
            if (d.projectId !== project.id) return false;
            if (role === "viewer" && d.status === "draft") return false;
            return true;
          });

          const projectPublishedIds = projectDocs
            .filter((d) => d.status === "published")
            .map((d) => d.id);

          const selectedInProject = projectPublishedIds.filter((id) =>
            selectedSet.has(id)
          ).length;

          const allProjectSelected =
            projectPublishedIds.length > 0 &&
            selectedInProject === projectPublishedIds.length;
          const partialProjectSelected =
            selectedInProject > 0 && selectedInProject < projectPublishedIds.length;

          return (
            <div
              key={project.id}
              className="rounded-[8px] border border-[#E5E7EB] bg-[#FFFFFF]"
            >
              {/* Project Row */}
              <button
                type="button"
                disabled={projectPublishedIds.length === 0}
                onClick={() => onToggleProject(project.id, projectPublishedIds)}
                className="flex w-full items-center justify-between gap-2 border-b border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2.5 text-left rounded-t-[8px] cursor-pointer disabled:cursor-not-allowed"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border ${
                      allProjectSelected || partialProjectSelected
                        ? "border-[#1868DB] bg-[#1868DB] text-[#FFFFFF]"
                        : "border-[#E5E7EB] bg-[#FFFFFF]"
                    }`}
                  >
                    {allProjectSelected ? (
                      <CheckSquare className="h-3.5 w-3.5" />
                    ) : partialProjectSelected ? (
                      <span className="h-0.5 w-2 bg-[#FFFFFF]" />
                    ) : (
                      <Square className="h-3.5 w-3.5 text-transparent" />
                    )}
                  </span>
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${projectDotColor(
                      project.color
                    )}`}
                  />
                  <span className="label-md truncate text-[#292A2E]">
                    {project.name}
                  </span>
                </div>
                <span className="caption shrink-0 text-[#292A2E]/65">
                  {selectedInProject}/{projectPublishedIds.length}
                </span>
              </button>

              {/* Document Rows */}
              <div className="divide-y divide-[#E5E7EB]">
                {projectDocs.length === 0 ? (
                  <p className="caption px-3 py-2.5 text-[#292A2E]/60">
                    Belum ada dokumen pada cakupan ini.
                  </p>
                ) : (
                  projectDocs.map((doc) => {
                    const isDraft = doc.status === "draft";
                    const isChecked = !isDraft && selectedSet.has(doc.id);

                    if (isDraft) {
                      return (
                        <div
                          key={doc.id}
                          className="flex items-start gap-2.5 bg-[#F7F8FA] px-3 py-2.5 opacity-80"
                          title="Dokumen Draft hanya tersimpan di PostgreSQL dan tidak masuk index Qdrant."
                        >
                          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#292A2E]/55" />
                          <div className="min-w-0 flex-1">
                            <p className="body-sm truncate text-[#292A2E]/75">
                              {doc.title}
                            </p>
                            <div className="mt-1 flex items-center gap-1.5">
                              <Chip variant="outline" className="py-0.5 text-[11px]">
                                Draft · Terisolasi
                              </Chip>
                            </div>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <label
                        key={doc.id}
                        className="flex cursor-pointer items-start gap-2.5 px-3 py-2.5 hover:bg-[#F7F8FA]/60 transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => onToggleDoc(doc.id)}
                          className="mt-0.5 h-4 w-4 shrink-0 rounded-[4px] border-[#E5E7EB] accent-[#1868DB] cursor-pointer"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <FormatIcon format={doc.format} />
                            <span className="body-sm truncate text-[#292A2E]">
                              {doc.title}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center gap-2">
                            <span className="caption text-[#292A2E]/60">
                              {doc.format === "postman"
                                ? "Postman API"
                                : doc.format === "pdf"
                                ? "PDF"
                                : "Markdown"}
                            </span>
                            <span className="caption text-[#292A2E]/45">·</span>
                            <span className="caption text-[#292A2E]/60">
                              {doc.chunkCount} chunks
                            </span>
                          </div>
                        </div>
                      </label>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-[320px] shrink-0 border-r border-[#E5E7EB] bg-[#FFFFFF] lg:block">
        <div className="sticky top-[84px] h-[calc(100vh-84px)]">
          {sidebarContent}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 flex bg-[#292A2E]/35 lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseMobile();
          }}
        >
          <aside className="h-full w-[85vw] max-w-[340px] border-r border-[#E5E7EB] bg-[#FFFFFF] shadow-lg">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
