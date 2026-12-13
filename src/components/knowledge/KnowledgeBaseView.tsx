"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Building2,
  Eye,
  FileCode,
  FileText,
  FolderPlus,
  Loader2,
  Lock,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Send,
  Share2,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { FilterDropdown } from "@/components/ui/FilterDropdown";
import { Modal } from "@/components/ui/Modal";
import { buildFolderPathMap } from "@/lib/folder-tree";
import {
  ORG_LEVEL_SHORT,
  VISIBILITY_LEVEL_LABEL,
  canManageDocument,
  formatVisibilitySummary,
} from "@/lib/org-access";
import type {
  DemoPersona,
  DocumentRecord,
  FolderRecord,
  OrgUnitRecord,
  ProjectRecord,
  VisibilityLevel,
} from "@/lib/types";

interface KnowledgeBaseViewProps {
  orgUnits: OrgUnitRecord[];
  activePersona: DemoPersona;
  projects: ProjectRecord[];
  folders: FolderRecord[];
  documents: DocumentRecord[];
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
    .filter(
      (line) =>
        line &&
        !line.startsWith("# ") &&
        !line.startsWith("```") &&
        !line.startsWith("---")
    );

  const joined = lines
    .join(" ")
    .replace(/^[>\-*+\d.]+\s+/g, "")
    .replace(/[#`*>\[\]|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const normalizedTitle = title.replace(/\.(md|json|pdf)$/i, "").toLowerCase();
  const excerpt =
    joined.toLowerCase().startsWith(normalizedTitle) &&
    joined.length > normalizedTitle.length + 12
      ? joined.slice(normalizedTitle.length).replace(/^[\s:.\-]+/, "")
      : joined;

  return excerpt.length > 130 ? `${excerpt.slice(0, 130).trim()}...` : excerpt;
}

export function KnowledgeBaseView({
  orgUnits,
  activePersona,
  projects,
  folders,
  documents,
  onCreateDocument,
  onCreateProject,
  onEditDocument,
  onOpenDocument,
  onToggleStatus,
  onDeleteDocument,
  highlightedDocId,
}: KnowledgeBaseViewProps) {
  const [filterUnitId, setFilterUnitId] = useState<string>("all");
  const [filterVisibility, setFilterVisibility] = useState<
    "all" | VisibilityLevel
  >("all");
  const [filterProjectId, setFilterProjectId] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<
    "all" | "published" | "draft"
  >("all");
  const [searchFilter, setSearchFilter] = useState("");
  const [syncingDocId, setSyncingDocId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DocumentRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const isAdminMode = activePersona.role !== "member";

  const orgUnitMap = useMemo(
    () => new Map(orgUnits.map((u) => [u.id, u])),
    [orgUnits]
  );

  const projectMap = useMemo(
    () => new Map(projects.map((p) => [p.id, p])),
    [projects]
  );

  const folderPathMap = useMemo(() => buildFolderPathMap(folders), [folders]);

  const ownerUnitFilterOptions = useMemo(() => {
    const counts = new Map<string, number>();
    for (const doc of documents) {
      counts.set(doc.ownerUnitId, (counts.get(doc.ownerUnitId) ?? 0) + 1);
    }
    return orgUnits
      .filter((u) => (counts.get(u.id) ?? 0) > 0)
      .map((u) => ({
        unit: u,
        count: counts.get(u.id) ?? 0,
      }));
  }, [orgUnits, documents]);

  const projectCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const doc of documents) {
      counts.set(doc.projectId, (counts.get(doc.projectId) ?? 0) + 1);
    }
    return counts;
  }, [documents]);

  const visibleProjects = useMemo(
    () => projects.filter((p) => (projectCounts.get(p.id) ?? 0) > 0),
    [projects, projectCounts]
  );

  const effectiveStatusFilter = isAdminMode ? filterStatus : "all";

  const visibleDocuments = useMemo(() => {
    const needle = searchFilter.trim().toLowerCase();
    return documents.filter((doc) => {
      if (filterUnitId !== "all" && doc.ownerUnitId !== filterUnitId) {
        return false;
      }
      if (
        filterVisibility !== "all" &&
        doc.visibilityLevel !== filterVisibility
      ) {
        return false;
      }
      if (filterProjectId !== "all" && doc.projectId !== filterProjectId) {
        return false;
      }
      if (
        effectiveStatusFilter !== "all" &&
        doc.status !== effectiveStatusFilter
      ) {
        return false;
      }
      if (needle) {
        const projectName = (
          projectMap.get(doc.projectId)?.name ?? ""
        ).toLowerCase();
        const ownerName = (
          orgUnitMap.get(doc.ownerUnitId)?.name ?? ""
        ).toLowerCase();
        const folderPath = (
          doc.folderId ? folderPathMap.get(doc.folderId) ?? "" : ""
        ).toLowerCase();
        const scopeLabel = formatVisibilitySummary(doc, orgUnits).toLowerCase();
        const matches =
          doc.title.toLowerCase().includes(needle) ||
          doc.author.toLowerCase().includes(needle) ||
          projectName.includes(needle) ||
          ownerName.includes(needle) ||
          folderPath.includes(needle) ||
          scopeLabel.includes(needle);
        if (!matches) return false;
      }
      return true;
    });
  }, [
    documents,
    filterUnitId,
    filterVisibility,
    filterProjectId,
    effectiveStatusFilter,
    searchFilter,
    projectMap,
    orgUnitMap,
    folderPathMap,
    orgUnits,
  ]);

  const hasActiveFilter =
    filterUnitId !== "all" ||
    filterVisibility !== "all" ||
    filterProjectId !== "all" ||
    effectiveStatusFilter !== "all" ||
    searchFilter.trim().length > 0;

  const handleResetFilters = () => {
    setFilterUnitId("all");
    setFilterVisibility("all");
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
            Knowledge Base &amp; Enterprise Governance
          </h1>
          <p className="body-sm mt-1 text-[#575962]">
            {activePersona.role === "super_admin"
              ? `Mode ${activePersona.name}: kelola dokumen, target sharing lintas level (Company ke Team), dan sinkronisasi Qdrant di seluruh unit.`
              : activePersona.role === "unit_admin"
              ? `Mode ${activePersona.name}: kelola & publish dokumen milik ${activePersona.unitName}; dokumen share dari unit lain tampil sebagai Read-Only.`
              : `Mode ${activePersona.name} (Read-Only): hanya menampilkan dokumen Published yang dibagikan ke ${activePersona.unitName} dan induknya.`}
          </p>
        </div>

        {isAdminMode ? (
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={onCreateProject}>
              <FolderPlus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah Space / Project</span>
            </Button>
            <Button variant="primary" onClick={onCreateDocument}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah Dokumen</span>
            </Button>
          </div>
        ) : (
          <Chip
            variant="neutral"
            shape="tag"
            className="self-start md:self-auto"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Akses Read-Only ({activePersona.unitName})</span>
          </Chip>
        )}
      </div>

      {/* Filter Toolbar */}
      <div className="space-y-3">
        {/* Project / Space Pills */}
        <div
          role="group"
          aria-label="Filter space atau project"
          className="flex flex-wrap items-center gap-1.5"
        >
          <button
            type="button"
            aria-pressed={filterProjectId === "all"}
            onClick={() => setFilterProjectId("all")}
            className={`label-sm min-h-[36px] rounded-[6px] border px-3 py-1.5 transition-colors cursor-pointer ${
              filterProjectId === "all"
                ? "border-[#1868DB] bg-[#EDF4FF] text-[#1559BC]"
                : "border-[#E5E7EB] bg-[#FFFFFF] text-[#575962] hover:border-[#9CA3AF] hover:text-[#292A2E]"
            }`}
          >
            Semua Space ({documents.length})
          </button>
          {visibleProjects.map((project) => {
            const count = projectCounts.get(project.id) ?? 0;
            return (
              <button
                key={project.id}
                type="button"
                aria-pressed={filterProjectId === project.id}
                onClick={() => setFilterProjectId(project.id)}
                className={`label-sm min-h-[36px] rounded-[6px] border px-3 py-1.5 transition-colors cursor-pointer ${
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

        {/* Unit, Visibility Scope, Search & Status */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
            <label htmlFor="kb-search-input" className="sr-only">
              Cari judul dokumen, penulis, unit, atau scope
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
              placeholder="Cari judul, penulis, atau unit..."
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

          <FilterDropdown
            ariaLabel="Filter unit pemilik dokumen"
            value={filterUnitId}
            onChange={setFilterUnitId}
            icon={<Building2 className="h-3.5 w-3.5 text-[#575962]" aria-hidden="true" />}
            className="w-full sm:w-auto sm:min-w-[195px]"
            options={[
              {
                value: "all",
                label: "Semua Unit Pemilik",
                count: documents.length,
              },
              ...ownerUnitFilterOptions.map(({ unit, count }) => ({
                value: unit.id,
                label: unit.name,
                badge: ORG_LEVEL_SHORT[unit.level],
                count,
              })),
            ]}
          />

          <FilterDropdown
            ariaLabel="Filter level sharing dokumen"
            value={filterVisibility}
            onChange={(next) =>
              setFilterVisibility(next as "all" | VisibilityLevel)
            }
            icon={<Share2 className="h-3.5 w-3.5 text-[#575962]" aria-hidden="true" />}
            className="w-full sm:w-auto sm:min-w-[195px]"
            options={[
              {
                value: "all",
                label: "Semua Scope Sharing",
              },
              ...(Object.keys(VISIBILITY_LEVEL_LABEL) as VisibilityLevel[]).map(
                (lvl) => ({
                  value: lvl,
                  label: `Scope: ${VISIBILITY_LEVEL_LABEL[lvl]}`,
                })
              ),
            ]}
          />

          {isAdminMode && (
            <FilterDropdown
              ariaLabel="Filter status dokumen"
              value={filterStatus}
              onChange={(next) =>
                setFilterStatus(next as "all" | "published" | "draft")
              }
              icon={<SlidersHorizontal className="h-3.5 w-3.5 text-[#575962]" aria-hidden="true" />}
              align="right"
              className="w-full sm:w-auto sm:min-w-[160px]"
              options={[
                { value: "all", label: "Semua Status" },
                { value: "published", label: "Published" },
                { value: "draft", label: "Draft" },
              ]}
            />
          )}

          {hasActiveFilter && (
            <Button
              variant="tertiary"
              size="compact"
              onClick={handleResetFilters}
              className="h-10 border border-[#D1D5DB] px-3 text-[#575962] hover:text-[#292A2E]"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </Button>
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
                  ? "Ubah atau reset filter unit, scope sharing, space, status, atau kata kunci untuk melihat dokumen lain."
                  : "Belum ada dokumen yang dibagikan ke cakupan unit persona ini."}
              </p>
            </div>
            {hasActiveFilter && (
              <Button
                variant="secondary"
                size="compact"
                onClick={handleResetFilters}
              >
                Reset Filter
              </Button>
            )}
          </div>
        </Card>
      ) : (
        <>
          {/* Desktop Structured Document Registry Table */}
          <div className="hidden overflow-hidden rounded-[8px] border border-[#E5E7EB] bg-[#FFFFFF] lg:block">
            <table className="w-full table-fixed border-collapse text-left">
              <colgroup>
                <col className="w-[34%]" />
                <col className="w-[21%]" />
                <col className="w-[22%]" />
                <col className="w-[23%]" />
              </colgroup>
              <thead>
                <tr className="border-b border-[#E5E7EB] bg-[#F7F8FA] text-[12px] font-medium text-[#575962]">
                  <th scope="col" className="px-4 py-3">
                    Dokumen
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Unit Pemilik &amp; Space
                  </th>
                  <th scope="col" className="px-3 py-3">
                    Permission &amp; Status
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {visibleDocuments.map((doc) => {
                  const project = projectMap.get(doc.projectId);
                  const ownerUnit = orgUnitMap.get(doc.ownerUnitId);
                  const folderPath = doc.folderId
                    ? folderPathMap.get(doc.folderId)
                    : undefined;
                  const isDraft = doc.status === "draft";
                  const isSyncing = syncingDocId === doc.id;
                  const isHighlighted = highlightedDocId === doc.id;
                  const excerpt = extractCleanExcerpt(doc.content, doc.title);
                  const canManage = canManageDocument(
                    activePersona,
                    doc,
                    orgUnits
                  );
                  const visibilityText = formatVisibilitySummary(doc, orgUnits);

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
                        className={`px-4 py-3.5 ${
                          isHighlighted
                            ? "border-l-[3px] border-l-[#1868DB]"
                            : ""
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
                          <p
                            className="caption mt-0.5 truncate text-[#575962]"
                            title={doc.author}
                          >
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

                      <td className="px-3 py-3.5">
                        <div className="flex min-w-0 flex-col items-start gap-1.5">
                          {ownerUnit && (
                            <span className="inline-flex max-w-full items-center gap-1.5 text-[12px] font-medium text-[#292A2E]">
                              <span className="shrink-0 rounded-[4px] border border-[#D1D5DB] bg-[#F7F8FA] px-1.5 py-0 font-mono text-[10px] text-[#575962]">
                                {ORG_LEVEL_SHORT[ownerUnit.level]}
                              </span>
                              <span className="truncate" title={ownerUnit.name}>
                                {ownerUnit.name}
                              </span>
                            </span>
                          )}
                          <span
                            className="caption max-w-full truncate text-[#575962]"
                            title={`${project?.name ?? doc.projectId}${folderPath ? ` / ${folderPath}` : ""}`}
                          >
                            {project?.name ?? doc.projectId}
                            {folderPath ? ` / ${folderPath}` : ""}
                          </span>
                          <Chip
                            variant="outline"
                            shape="tag"
                            className="py-0.5 text-[11px]"
                          >
                            {doc.format === "postman" ? (
                              <FileCode
                                className="h-3 w-3 text-[#1868DB]"
                                aria-hidden="true"
                              />
                            ) : (
                              <FileText
                                className="h-3 w-3 text-[#575962]"
                                aria-hidden="true"
                              />
                            )}
                            <span>{formatLabel(doc.format)}</span>
                          </Chip>
                        </div>
                      </td>

                      <td className="px-3 py-3.5">
                        <div className="min-w-0 space-y-1.5">
                          <div className="inline-flex max-w-full items-center gap-1.5 rounded-[6px] border border-[#D1D5DB] bg-[#F7F8FA] px-2 py-0.5 text-[11.5px] font-medium text-[#292A2E]">
                            <Share2
                              className="h-3 w-3 shrink-0 text-[#575962]"
                              aria-hidden="true"
                            />
                            <span className="truncate" title={visibilityText}>
                              {visibilityText}
                            </span>
                          </div>

                          {isDraft ? (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Chip variant="outline">
                                <Lock className="h-3 w-3" aria-hidden="true" />
                                <span>Draft</span>
                              </Chip>
                              <span className="caption text-[#575962]">
                                Postgres only
                              </span>
                            </div>
                          ) : (
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Chip variant="primary">
                                <span>Published</span>
                              </Chip>
                              <span className="caption font-mono tabular-nums text-[#575962]">
                                {doc.chunkCount} chunks
                              </span>
                            </div>
                          )}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <Button
                            variant="tertiary"
                            size="compact"
                            onClick={() => onOpenDocument(doc.id)}
                            className="border border-[#D1D5DB]"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Buka</span>
                          </Button>

                          {canManage ? (
                            <>
                              <Button
                                variant="tertiary"
                                size="compact"
                                onClick={() => onEditDocument(doc)}
                                disabled={isSyncing}
                                className="border border-[#D1D5DB]"
                              >
                                <Pencil
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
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
                                    <Loader2
                                      className="h-3.5 w-3.5 animate-spin"
                                      aria-hidden="true"
                                    />
                                    <span>Sync...</span>
                                  </>
                                ) : isDraft ? (
                                  <>
                                    <Send
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    />
                                    <span>Publish</span>
                                  </>
                                ) : (
                                  <>
                                    <Lock
                                      className="h-3.5 w-3.5"
                                      aria-hidden="true"
                                    />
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
                                <Trash2
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </Button>
                            </>
                          ) : (
                            isAdminMode && (
                              <span className="caption rounded-[6px] border border-[#E5E7EB] bg-[#F7F8FA] px-2 py-1 text-[#575962]">
                                Shared · Read-only
                              </span>
                            )
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile & Tablet Stacked Registry Cards */}
          <div className="space-y-3 lg:hidden">
            {visibleDocuments.map((doc) => {
              const project = projectMap.get(doc.projectId);
              const ownerUnit = orgUnitMap.get(doc.ownerUnitId);
              const folderPath = doc.folderId
                ? folderPathMap.get(doc.folderId)
                : undefined;
              const isDraft = doc.status === "draft";
              const isSyncing = syncingDocId === doc.id;
              const isHighlighted = highlightedDocId === doc.id;
              const excerpt = extractCleanExcerpt(doc.content, doc.title);
              const canManage = canManageDocument(activePersona, doc, orgUnits);
              const visibilityText = formatVisibilitySummary(doc, orgUnits);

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
                      {ownerUnit && (
                        <span className="rounded-[4px] border border-[#D1D5DB] bg-[#F7F8FA] px-1.5 py-0.5 font-mono text-[10.5px] text-[#575962]">
                          {ownerUnit.name}
                        </span>
                      )}
                      <span className="label-sm break-words [overflow-wrap:anywhere] text-[#292A2E]">
                        {project?.name ?? doc.projectId}
                        {folderPath ? ` / ${folderPath}` : ""}
                      </span>
                    </div>

                    {isDraft ? (
                      <Chip variant="outline">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        <span>Draft · Postgres</span>
                      </Chip>
                    ) : (
                      <Chip variant="primary">
                        <span className="tabular-nums">
                          Published · {doc.chunkCount} chunks
                        </span>
                      </Chip>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Chip
                      variant="outline"
                      shape="tag"
                      className="py-0.5 text-[11.5px]"
                    >
                      <Share2
                        className="h-3 w-3 text-[#575962]"
                        aria-hidden="true"
                      />
                      <span>{visibilityText}</span>
                    </Chip>
                    <Chip
                      variant="outline"
                      shape="tag"
                      className="py-0.5 text-[11.5px]"
                    >
                      <span>{formatLabel(doc.format)}</span>
                    </Chip>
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

                    {canManage ? (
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
                              <Loader2
                                className="h-3.5 w-3.5 animate-spin"
                                aria-hidden="true"
                              />
                              <span>Sync...</span>
                            </>
                          ) : isDraft ? (
                            <>
                              <Send
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>Publish</span>
                            </>
                          ) : (
                            <>
                              <Lock
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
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
                    ) : (
                      isAdminMode && (
                        <span className="caption ml-auto text-[#575962]">
                          Shared · Read-only
                        </span>
                      )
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
