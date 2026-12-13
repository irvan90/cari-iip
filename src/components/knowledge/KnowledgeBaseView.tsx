"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Eye,
  FileCode,
  FileText,
  FolderPlus,
  Loader2,
  Lock,
  Pencil,
  Plus,
  Search,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Modal } from "@/components/ui/Modal";
import { buildFolderPathMap } from "@/lib/folder-tree";
import type {
  DocumentRecord,
  FolderRecord,
  ProjectRecord,
  UserRole,
} from "@/lib/types";

interface KnowledgeBaseViewProps {
  projects: ProjectRecord[];
  folders: FolderRecord[];
  documents: DocumentRecord[];
  role: UserRole;
  onCreateDocument: () => void;
  onCreateProject: () => void;
  onEditDocument: (doc: DocumentRecord) => void;
  onOpenDocument: (docId: string) => void;
  onToggleStatus: (doc: DocumentRecord) => Promise<void>;
  onDeleteDocument: (docId: string) => Promise<void>;
  highlightedDocId?: string | null;
}

function formatLabel(format: DocumentRecord["format"]): string {
  if (format === "postman") return "Postman JSON";
  if (format === "pdf") return "PDF";
  return "Markdown";
}

function extractCleanExcerpt(content: string, title: string): string {
  const lines = content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("# ") && !line.startsWith("```") && !line.startsWith("---"));

  const joined = lines
    .join(" ")
    .replace(/^[>\-*+\d.]+\s+/g, "")
    .replace(/[#`*>\[\]|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const normalizedTitle = title.replace(/\.(md|json|pdf)$/i, "").toLowerCase();
  const excerpt =
    joined.toLowerCase().startsWith(normalizedTitle) && joined.length > normalizedTitle.length + 12
      ? joined.slice(normalizedTitle.length).replace(/^[\s:.\-]+/, "")
      : joined;

  return excerpt.length > 130 ? `${excerpt.slice(0, 130).trim()}...` : excerpt;
}

export function KnowledgeBaseView({
  projects,
  folders,
  documents,
  role,
  onCreateDocument,
  onCreateProject,
  onEditDocument,
  onOpenDocument,
  onToggleStatus,
  onDeleteDocument,
  highlightedDocId,
}: KnowledgeBaseViewProps) {
  const [filterProjectId, setFilterProjectId] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<"all" | "published" | "draft">("all");
  const [searchFilter, setSearchFilter] = useState("");
  const [syncingDocId, setSyncingDocId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DocumentRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const projectMap = useMemo(
    () => new Map(projects.map((p) => [p.id, p])),
    [projects]
  );

  const folderPathMap = useMemo(() => buildFolderPathMap(folders), [folders]);

  const roleFilteredDocuments = useMemo(
    () =>
      documents.filter((doc) => !(role === "viewer" && doc.status === "draft")),
    [documents, role]
  );

  const projectCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const doc of roleFilteredDocuments) {
      counts.set(doc.projectId, (counts.get(doc.projectId) ?? 0) + 1);
    }
    return counts;
  }, [roleFilteredDocuments]);

  const effectiveStatusFilter = role === "viewer" ? "all" : filterStatus;

  const visibleDocuments = useMemo(() => {
    const needle = searchFilter.trim().toLowerCase();
    return roleFilteredDocuments.filter((doc) => {
      if (filterProjectId !== "all" && doc.projectId !== filterProjectId) {
        return false;
      }
      if (effectiveStatusFilter !== "all" && doc.status !== effectiveStatusFilter) {
        return false;
      }
      if (needle) {
        const projectName = (projectMap.get(doc.projectId)?.name ?? "").toLowerCase();
        const folderPath = (doc.folderId ? folderPathMap.get(doc.folderId) ?? "" : "").toLowerCase();
        const matches =
          doc.title.toLowerCase().includes(needle) ||
          doc.author.toLowerCase().includes(needle) ||
          projectName.includes(needle) ||
          folderPath.includes(needle);
        if (!matches) return false;
      }
      return true;
    });
  }, [roleFilteredDocuments, filterProjectId, effectiveStatusFilter, searchFilter, projectMap, folderPathMap]);

  const hasActiveFilter =
    filterProjectId !== "all" ||
    effectiveStatusFilter !== "all" ||
    searchFilter.trim().length > 0;

  const handleResetFilters = () => {
    setFilterProjectId("all");
    setFilterStatus("all");
    setSearchFilter("");
  };

  const handleToggle = async (doc: DocumentRecord) => {
    setSyncingDocId(doc.id);
    try {
      await onToggleStatus(doc);
    } finally {
      setSyncingDocId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await onDeleteDocument(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 md:px-8 md:py-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[#E5E7EB] pb-5 md:flex-row md:flex-nowrap md:items-center md:justify-between">
        <div className="min-w-0 flex-1 max-w-2xl">
          <h1 className="headline-sm text-[#292A2E]">
            Knowledge Base &amp; Governance
          </h1>
          <p className="body-sm mt-1 text-[#575962]">
            {role === "admin"
              ? "Kelola dokumen lintas project, parsing Postman JSON atau PDF, dan sinkronisasi status Draft serta Published ke Qdrant."
              : "Mode Member / Viewer (Read-Only): hanya menampilkan dokumen berstatus Published."}
          </p>
        </div>

        {role === "admin" ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={onCreateProject}>
              <FolderPlus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah Project</span>
            </Button>
            <Button variant="primary" onClick={onCreateDocument}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah Dokumen</span>
            </Button>
          </div>
        ) : (
          <Chip variant="neutral" shape="tag" className="self-start md:self-auto">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Akses Read-Only (Viewer)</span>
          </Chip>
        )}
      </div>

      {/* Filter Toolbar: Project Tabs + Search Input + Status Filter */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="group"
          aria-label="Filter project"
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            aria-pressed={filterProjectId === "all"}
            onClick={() => setFilterProjectId("all")}
            className={`label-sm min-h-[38px] rounded-[6px] border px-3 py-1.5 transition-colors cursor-pointer ${
              filterProjectId === "all"
                ? "border-[#1868DB] bg-[#EDF4FF] text-[#1559BC]"
                : "border-[#E5E7EB] bg-[#FFFFFF] text-[#575962] hover:border-[#9CA3AF] hover:text-[#292A2E]"
            }`}
          >
            Semua Project ({roleFilteredDocuments.length})
          </button>
          {projects.map((project) => {
            const count = projectCounts.get(project.id) ?? 0;
            return (
              <button
                key={project.id}
                type="button"
                aria-pressed={filterProjectId === project.id}
                onClick={() => setFilterProjectId(project.id)}
                className={`label-sm min-h-[38px] rounded-[6px] border px-3 py-1.5 transition-colors cursor-pointer ${
                  filterProjectId === project.id
                    ? "border-[#1868DB] bg-[#EDF4FF] text-[#1559BC]"
                    : "border-[#E5E7EB] bg-[#FFFFFF] text-[#575962] hover:border-[#9CA3AF] hover:text-[#292A2E]"
                }`}
              >
                {project.name} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1 sm:w-64 sm:flex-initial">
            <label htmlFor="kb-search-input" className="sr-only">
              Cari judul dokumen atau penulis
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#575962]"
              aria-hidden="true"
            />
            <input
              id="kb-search-input"
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Cari judul atau penulis..."
              className="body-sm h-10 w-full rounded-[8px] border border-[#D1D5DB] bg-[#FFFFFF] pl-8 pr-8 text-[#292A2E] placeholder:text-[#666870] hover:border-[#9CA3AF] focus-visible:border-[#1868DB] focus-visible:ring-2 focus-visible:ring-[#1868DB]/25 focus-visible:outline-none"
            />
            {searchFilter && (
              <button
                type="button"
                onClick={() => setSearchFilter("")}
                aria-label="Hapus filter pencarian"
                className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#575962] hover:bg-[#F7F8FA] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {role === "admin" && (
            <select
              aria-label="Filter status dokumen"
              value={filterStatus}
              onChange={(e) =>
                setFilterStatus(e.target.value as "all" | "published" | "draft")
              }
              className="body-sm h-10 rounded-[8px] border border-[#D1D5DB] bg-[#FFFFFF] px-3 text-[#292A2E] hover:border-[#9CA3AF] focus-visible:border-[#1868DB] focus-visible:ring-2 focus-visible:ring-[#1868DB]/25 focus-visible:outline-none"
            >
              <option value="all">Semua Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          )}
        </div>
      </div>

      {/* Document Registry / Empty State */}
      {visibleDocuments.length === 0 ? (
        <Card muted>
          <div className="flex flex-wrap items-center justify-between gap-3 py-1">
            <div>
              <p className="label-md text-[#292A2E]">
                Tidak ada dokumen yang cocok dengan filter aktif
              </p>
              <p className="body-sm mt-0.5 text-[#575962]">
                {hasActiveFilter
                  ? "Ubah atau reset filter project, status, atau kata kunci untuk melihat seluruh dokumen."
                  : "Belum ada dokumen yang terdaftar di Knowledge Base."}
              </p>
            </div>
            {hasActiveFilter && (
              <Button variant="secondary" size="compact" onClick={handleResetFilters}>
                Reset Filter
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <>
          {/* Desktop Structured Document Registry Table */}
          <div className="hidden overflow-hidden rounded-[8px] border border-[#E5E7EB] bg-[#FFFFFF] lg:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#F7F8FA] text-[12px] font-medium text-[#575962]">
                  <th scope="col" className="px-4 py-3">
                    Dokumen
                  </th>
                  <th scope="col" className="px-4 py-3 whitespace-nowrap">
                    Project &amp; Format
                  </th>
                  <th scope="col" className="px-4 py-3 whitespace-nowrap">
                    Status Qdrant
                  </th>
                  <th scope="col" className="px-4 py-3 text-right whitespace-nowrap">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {visibleDocuments.map((doc) => {
                  const project = projectMap.get(doc.projectId);
                  const folderPath = doc.folderId
                    ? folderPathMap.get(doc.folderId)
                    : undefined;
                  const isDraft = doc.status === "draft";
                  const isSyncing = syncingDocId === doc.id;
                  const isHighlighted = highlightedDocId === doc.id;
                  const excerpt = extractCleanExcerpt(doc.content, doc.title);

                  return (
                    <tr
                      key={doc.id}
                      className={`align-top transition-colors ${
                        isHighlighted
                          ? "bg-[#EDF4FF]/45"
                          : isDraft
                          ? "bg-[#F7F8FA]/75 hover:bg-[#F7F8FA]"
                          : "hover:bg-[#F7F8FA]/60"
                      }`}
                    >
                      <td
                        className={`px-4 py-3.5 max-w-[420px] ${
                          isHighlighted ? "border-l-[3px] border-l-[#1868DB]" : ""
                        }`}
                      >
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => onOpenDocument(doc.id)}
                            className="label-md block max-w-full text-left break-words [overflow-wrap:anywhere] text-[#292A2E] hover:text-[#1559BC] hover:underline cursor-pointer"
                          >
                            {doc.title}
                          </button>
                          <p className="caption mt-0.5 text-[#575962]">
                            {doc.author} ·{" "}
                            {new Date(doc.updatedAt).toLocaleString("id-ID", {
                              dateStyle: "medium",
                              timeStyle: "short",
                            })}
                          </p>
                          {excerpt && (
                            <p className="body-sm mt-1.5 line-clamp-2 text-[#575962]">
                              {excerpt}
                            </p>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex flex-col items-start gap-1.5">
                          <div className="max-w-[240px]">
                            <span className="label-sm block truncate text-[#292A2E]">
                              {project?.name ?? doc.projectId}
                            </span>
                            {folderPath && (
                              <span
                                className="caption block truncate text-[#575962]"
                                title={folderPath}
                              >
                                / {folderPath}
                              </span>
                            )}
                          </div>
                          <Chip variant="outline" shape="tag" className="py-0.5 text-[11.5px]">
                            {doc.format === "postman" ? (
                              <FileCode className="h-3 w-3 text-[#1868DB]" aria-hidden="true" />
                            ) : (
                              <FileText className="h-3 w-3 text-[#575962]" aria-hidden="true" />
                            )}
                            <span>{formatLabel(doc.format)}</span>
                          </Chip>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {isDraft ? (
                          <div className="space-y-1">
                            <Chip variant="outline">
                              <Lock className="h-3 w-3" aria-hidden="true" />
                              <span>Draft</span>
                            </Chip>
                            <p className="caption text-[#575962]">Postgres only</p>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <Chip variant="primary">
                              <span>Published</span>
                            </Chip>
                            <p className="caption font-mono tabular-nums text-[#575962]">
                              {doc.chunkCount} chunks di Qdrant
                            </p>
                          </div>
                        )}
                      </td>

                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Button
                            variant="tertiary"
                            size="compact"
                            onClick={() => onOpenDocument(doc.id)}
                            className="border border-[#D1D5DB]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Buka</span>
                          </Button>

                          {role === "admin" && (
                            <>
                              <Button
                                variant="tertiary"
                                size="compact"
                                onClick={() => onEditDocument(doc)}
                                disabled={isSyncing}
                                className="border border-[#D1D5DB]"
                              >
                                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Edit</span>
                              </Button>

                              <Button
                                variant={isDraft ? "primary" : "secondary"}
                                size="compact"
                                onClick={() => handleToggle(doc)}
                                disabled={isSyncing}
                              >
                                {isSyncing ? (
                                  <>
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                    <span>Sync...</span>
                                  </>
                                ) : isDraft ? (
                                  <>
                                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Publish</span>
                                  </>
                                ) : (
                                  <>
                                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>Tarik ke Draft</span>
                                  </>
                                )}
                              </Button>

                              <Button
                                variant="tertiary"
                                size="compact"
                                onClick={() => setDeleteTarget(doc)}
                                disabled={isSyncing}
                                className="px-2.5 text-[#B42318] hover:bg-[#FEF2F1]"
                                aria-label={`Hapus dokumen ${doc.title}`}
                                title="Hapus dokumen permanen"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile & Tablet Stacked Registry Cards (Zero Horizontal Overflow) */}
          <div className="space-y-3 lg:hidden">
            {visibleDocuments.map((doc) => {
              const project = projectMap.get(doc.projectId);
              const folderPath = doc.folderId
                ? folderPathMap.get(doc.folderId)
                : undefined;
              const isDraft = doc.status === "draft";
              const isSyncing = syncingDocId === doc.id;
              const isHighlighted = highlightedDocId === doc.id;
              const excerpt = extractCleanExcerpt(doc.content, doc.title);

              return (
                <Card
                  key={doc.id}
                  className={`min-w-0 space-y-3 ${
                    isHighlighted
                      ? "border-[#1868DB] border-l-[3px] bg-[#EDF4FF]/35"
                      : isDraft
                      ? "bg-[#F7F8FA]"
                      : "bg-[#FFFFFF]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                      <span className="label-sm break-words [overflow-wrap:anywhere] text-[#292A2E]">
                        {project?.name ?? doc.projectId}
                        {folderPath ? ` / ${folderPath}` : ""}
                      </span>
                      <Chip variant="outline" shape="tag" className="py-0.5 text-[11.5px]">
                        {doc.format === "postman" ? (
                          <FileCode className="h-3 w-3 text-[#1868DB]" aria-hidden="true" />
                        ) : (
                          <FileText className="h-3 w-3 text-[#575962]" aria-hidden="true" />
                        )}
                        <span>{formatLabel(doc.format)}</span>
                      </Chip>
                    </div>

                    {isDraft ? (
                      <Chip variant="outline">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        <span>Draft · Postgres</span>
                      </Chip>
                    ) : (
                      <Chip variant="primary">
                        <span className="tabular-nums">Published · {doc.chunkCount} chunks</span>
                      </Chip>
                    )}
                  </div>

                  <div className="min-w-0">
                    <h2 className="label-lg break-words [overflow-wrap:anywhere] text-[#292A2E]">
                      {doc.title}
                    </h2>
                    <p className="caption mt-0.5 text-[#575962]">
                      {doc.author} ·{" "}
                      {new Date(doc.updatedAt).toLocaleString("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                    {excerpt && (
                      <p className="body-sm mt-2 break-words [overflow-wrap:anywhere] text-[#575962]">
                        {excerpt}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-[#E5E7EB] pt-3">
                    <Button
                      variant="tertiary"
                      size="compact"
                      onClick={() => onOpenDocument(doc.id)}
                      className="border border-[#D1D5DB]"
                    >
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Buka</span>
                    </Button>

                    {role === "admin" && (
                      <>
                        <Button
                          variant="tertiary"
                          size="compact"
                          onClick={() => onEditDocument(doc)}
                          disabled={isSyncing}
                          className="border border-[#D1D5DB]"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </Button>

                        <Button
                          variant={isDraft ? "primary" : "secondary"}
                          size="compact"
                          onClick={() => handleToggle(doc)}
                          disabled={isSyncing}
                        >
                          {isSyncing ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                              <span>Sync...</span>
                            </>
                          ) : isDraft ? (
                            <>
                              <Send className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Publish</span>
                            </>
                          ) : (
                            <>
                              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Tarik ke Draft</span>
                            </>
                          )}
                        </Button>

                        <Button
                          variant="tertiary"
                          size="compact"
                          onClick={() => setDeleteTarget(doc)}
                          disabled={isSyncing}
                          className="ml-auto px-3 text-[#B42318] hover:bg-[#FEF2F1]"
                          aria-label={`Hapus dokumen ${doc.title}`}
                          title="Hapus dokumen permanen"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => !isDeleting && setDeleteTarget(null)}
        title="Hapus Dokumen Permanen"
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-[8px] border border-[#D04437]/40 bg-[#FEF2F1] p-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-[#B42318]"
              aria-hidden="true"
            />
            <div className="body-sm min-w-0 text-[#292A2E]">
              Dokumen{" "}
              <span className="font-medium break-words [overflow-wrap:anywhere]">
                {deleteTarget?.title}
              </span>{" "}
              akan dihapus dari Neon PostgreSQL dan seluruh point vektornya akan
              dihapus dari Qdrant Cloud.
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              variant="tertiary"
              onClick={() => setDeleteTarget(null)}
              disabled={isDeleting}
            >
              Batal
            </Button>
            <Button
              variant="danger"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Menghapus..." : "Hapus Permanen"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
