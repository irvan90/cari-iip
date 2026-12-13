"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronRight,
  FileCode,
  FileText,
  Folder,
  FolderInput,
  FolderOpen,
  FolderPlus,
  Loader2,
  Lock,
  Minus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { buildFolderOptionsForProject } from "@/lib/folder-tree";
import type {
  DocumentRecord,
  FolderRecord,
  ProjectColor,
  ProjectRecord,
  UserRole,
} from "@/lib/types";

interface DynamicScopeSidebarProps {
  projects: ProjectRecord[];
  folders: FolderRecord[];
  documents: DocumentRecord[];
  selectedDocIds: string[];
  onToggleDoc: (docId: string) => void;
  onToggleProject: (projectId: string, publishedDocIds: string[]) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
  onCreateFolder: (projectId: string, parentId: string | null) => void;
  onDeleteFolder: (folder: FolderRecord) => Promise<void>;
  onMoveDocument: (docId: string, folderId: string | null) => Promise<void>;
  role: UserRole;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface FolderNodeView {
  folder: FolderRecord;
  depth: number;
  subtreePublishedIds: string[];
  directDocs: DocumentRecord[];
  children: FolderNodeView[];
}

function projectFolderColor(color: ProjectColor): string {
  switch (color) {
    case "primary":
      return "text-[#1868DB]";
    case "neutral":
      return "text-[#292A2E]";
    case "muted":
    default:
      return "text-[#575962]";
  }
}

function formatSearchLabel(format: DocumentRecord["format"]): string {
  if (format === "postman") return "postman api json";
  if (format === "pdf") return "pdf";
  return "markdown md";
}

function FormatIcon({ format }: { format: DocumentRecord["format"] }) {
  if (format === "postman") {
    return (
      <FileCode
        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1868DB]"
        aria-hidden="true"
      />
    );
  }
  return (
    <FileText
      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#575962]"
      aria-hidden="true"
    />
  );
}

export function DynamicScopeSidebar({
  projects,
  folders,
  documents,
  selectedDocIds,
  onToggleDoc,
  onToggleProject,
  onSelectAll,
  onClearAll,
  onCreateFolder,
  onDeleteFolder,
  onMoveDocument,
  role,
  mobileOpen,
  onCloseMobile,
}: DynamicScopeSidebarProps) {
  const [scopeQuery, setScopeQuery] = useState("");
  const [collapsedNodes, setCollapsedNodes] = useState<Record<string, boolean>>({});
  const [movingDocId, setMovingDocId] = useState<string | null>(null);
  const [savingMoveDocId, setSavingMoveDocId] = useState<string | null>(null);
  const [deleteFolderTarget, setDeleteFolderTarget] = useState<FolderRecord | null>(
    null
  );
  const [isDeletingFolder, setIsDeletingFolder] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const publishedDocs = useMemo(
    () => documents.filter((d) => d.status === "published"),
    [documents]
  );
  const selectedSet = useMemo(() => new Set(selectedDocIds), [selectedDocIds]);
  const activeCount = useMemo(
    () => publishedDocs.filter((d) => selectedSet.has(d.id)).length,
    [publishedDocs, selectedSet]
  );

  const trimmedQuery = scopeQuery.trim().toLowerCase();
  const isSearchingScope = trimmedQuery.length > 0;

  const toggleCollapse = (nodeId: string) => {
    setCollapsedNodes((prev) => ({
      ...prev,
      [nodeId]: !prev[nodeId],
    }));
  };

  const allCollapsed =
    projects.length > 0 && projects.every((p) => Boolean(collapsedNodes[p.id]));

  const handleToggleCollapseAll = () => {
    if (allCollapsed) {
      setCollapsedNodes({});
      return;
    }
    const next: Record<string, boolean> = {};
    for (const p of projects) next[p.id] = true;
    for (const f of folders) next[f.id] = true;
    setCollapsedNodes(next);
  };

  const folderOptionsByProject = useMemo(() => {
    const map = new Map<string, ReturnType<typeof buildFolderOptionsForProject>>();
    for (const p of projects) {
      map.set(p.id, buildFolderOptionsForProject(folders, p.id));
    }
    return map;
  }, [projects, folders]);

  const visibleProjectTrees = useMemo(() => {
    const matchesDoc = (doc: DocumentRecord) =>
      doc.title.toLowerCase().includes(trimmedQuery) ||
      formatSearchLabel(doc.format).includes(trimmedQuery) ||
      doc.status.toLowerCase().includes(trimmedQuery);

    return projects
      .map((project) => {
        const projectFolders = folders
          .filter((f) => f.projectId === project.id)
          .sort((a, b) => a.name.localeCompare(b.name, "id-ID"));

        const projectFolderIds = new Set(projectFolders.map((f) => f.id));

        const roleVisibleDocs = documents.filter((d) => {
          if (d.projectId !== project.id) return false;
          if (role === "viewer" && d.status === "draft") return false;
          return true;
        });

        const projectPublishedIds = roleVisibleDocs
          .filter((d) => d.status === "published")
          .map((d) => d.id);

        const foldersByParent = new Map<string | null, FolderRecord[]>();
        for (const folder of projectFolders) {
          const parentKey =
            folder.parentId && projectFolderIds.has(folder.parentId)
              ? folder.parentId
              : null;
          const list = foldersByParent.get(parentKey) ?? [];
          list.push(folder);
          foldersByParent.set(parentKey, list);
        }

        const docsByFolder = new Map<string | null, DocumentRecord[]>();
        for (const doc of roleVisibleDocs) {
          const folderKey =
            doc.folderId && projectFolderIds.has(doc.folderId) ? doc.folderId : null;
          const list = docsByFolder.get(folderKey) ?? [];
          list.push(doc);
          docsByFolder.set(folderKey, list);
        }

        const projectMatches =
          isSearchingScope && project.name.toLowerCase().includes(trimmedQuery);

        const buildFolderNodes = (
          parentId: string | null,
          depth: number,
          ancestorMatched: boolean,
          visited: Set<string>
        ): FolderNodeView[] => {
          const children = foldersByParent.get(parentId) ?? [];
          const nodes: FolderNodeView[] = [];

          for (const folder of children) {
            if (visited.has(folder.id)) continue;
            visited.add(folder.id);

            const folderMatches =
              isSearchingScope && folder.name.toLowerCase().includes(trimmedQuery);
            const forceIncludeSubtree = ancestorMatched || folderMatches;

            const directAllDocs = docsByFolder.get(folder.id) ?? [];
            const directPublishedIds = directAllDocs
              .filter((d) => d.status === "published")
              .map((d) => d.id);

            const childNodes = buildFolderNodes(
              folder.id,
              depth + 1,
              forceIncludeSubtree,
              visited
            );

            const subtreePublishedIds = [
              ...directPublishedIds,
              ...childNodes.flatMap((c) => c.subtreePublishedIds),
            ];

            // Sembunyikan subfolder kosong saat mode Viewer
            if (role === "viewer" && subtreePublishedIds.length === 0) {
              continue;
            }

            const visibleDirectDocs =
              !isSearchingScope || forceIncludeSubtree
                ? directAllDocs
                : directAllDocs.filter(matchesDoc);

            if (
              isSearchingScope &&
              !forceIncludeSubtree &&
              visibleDirectDocs.length === 0 &&
              childNodes.length === 0
            ) {
              continue;
            }

            nodes.push({
              folder,
              depth,
              subtreePublishedIds,
              directDocs: visibleDirectDocs,
              children: childNodes,
            });
          }

          return nodes;
        };

        const rootFolders = buildFolderNodes(null, 1, projectMatches, new Set());
        const rootAllDocs = docsByFolder.get(null) ?? [];
        const rootDocs =
          !isSearchingScope || projectMatches
            ? rootAllDocs
            : rootAllDocs.filter(matchesDoc);

        return {
          project,
          projectPublishedIds,
          rootFolders,
          rootDocs,
          projectMatches,
          hasAnyFolder: projectFolders.length > 0,
        };
      })
      .filter((entry) => {
        if (!isSearchingScope) return true;
        return (
          entry.projectMatches ||
          entry.rootFolders.length > 0 ||
          entry.rootDocs.length > 0
        );
      });
  }, [projects, folders, documents, role, isSearchingScope, trimmedQuery]);

  const handleConfirmMove = async (docId: string, nextValue: string) => {
    const nextFolderId = nextValue || null;
    setSavingMoveDocId(docId);
    try {
      await onMoveDocument(docId, nextFolderId);
      setMovingDocId(null);
    } finally {
      setSavingMoveDocId(null);
    }
  };

  const handleConfirmDeleteFolder = async () => {
    if (!deleteFolderTarget) return;
    setIsDeletingFolder(true);
    try {
      await onDeleteFolder(deleteFolderTarget);
      setDeleteFolderTarget(null);
    } finally {
      setIsDeletingFolder(false);
    }
  };

  const renderDocumentRow = (
    doc: DocumentRecord,
    projectId: string,
    hasAnyFolder: boolean
  ) => {
    const isDraft = doc.status === "draft";
    const isChecked = !isDraft && selectedSet.has(doc.id);
    const isMovingThis = movingDocId === doc.id;
    const isSavingMove = savingMoveDocId === doc.id;
    const folderOptions = folderOptionsByProject.get(projectId) ?? [];

    return (
      <div
        key={doc.id}
        className={`rounded-[6px] px-2 py-1.5 transition-colors ${
          isDraft
            ? "text-[#575962]"
            : isChecked
            ? "bg-[#FFFFFF] text-[#292A2E] ring-1 ring-[#E5E7EB]"
            : "text-[#575962] hover:bg-[#ECEEF2]/70"
        }`}
      >
        <div className="flex items-start gap-1.5">
          {isDraft ? (
            <div
              className="flex min-w-0 flex-1 items-start gap-2"
              title="Dokumen Draft hanya tersimpan di PostgreSQL dan tidak masuk index Qdrant."
            >
              <Lock
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#575962]"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[13px] leading-[18px] line-clamp-2 break-words [overflow-wrap:anywhere] text-[#575962]">
                  {doc.title}
                </p>
                <p className="mt-0.5 text-[11px] text-[#666870]">
                  Draft · Postgres only
                </p>
              </div>
            </div>
          ) : (
            <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-2">
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => onToggleDoc(doc.id)}
                className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-[4px] border-[#9CA3AF] accent-[#1868DB] cursor-pointer"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start gap-1.5">
                  <FormatIcon format={doc.format} />
                  <span className="text-[13px] leading-[18px] line-clamp-2 break-words [overflow-wrap:anywhere] text-[#292A2E]">
                    {doc.title}
                  </span>
                </div>
                <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#575962]">
                  <span>
                    {doc.format === "postman"
                      ? "Postman API"
                      : doc.format === "pdf"
                      ? "PDF"
                      : "Markdown"}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {doc.chunkCount} chunks
                  </span>
                </div>
              </div>
            </label>
          )}

          {role === "admin" && hasAnyFolder && (
            <button
              type="button"
              onClick={() => setMovingDocId(isMovingThis ? null : doc.id)}
              disabled={isSavingMove}
              aria-expanded={isMovingThis}
              aria-label={`Pindah subfolder untuk ${doc.title}`}
              title="Pindah ke subfolder"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] text-[#575962] hover:bg-[#E5E7EB]/70 hover:text-[#1559BC] cursor-pointer"
            >
              {isSavingMove ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <FolderInput className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          )}
        </div>

        {/* Inline Subfolder Mover */}
        {role === "admin" && isMovingThis && (
          <div className="mt-2 flex items-center gap-1.5 border-t border-[#E5E7EB] pt-2">
            <select
              aria-label={`Pilih subfolder tujuan untuk ${doc.title}`}
              value={doc.folderId ?? ""}
              disabled={isSavingMove}
              onChange={(e) => handleConfirmMove(doc.id, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setMovingDocId(null);
              }}
              className="h-8 min-w-0 flex-1 rounded-[6px] border border-[#D1D5DB] bg-[#FFFFFF] px-2 text-[12px] text-[#292A2E] focus-visible:border-[#1868DB] focus-visible:outline-none"
            >
              <option value="">Root Project (Tanpa subfolder)</option>
              {folderOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.path}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setMovingDocId(null)}
              aria-label="Batal pindah subfolder"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] text-[#575962] hover:bg-[#ECEEF2] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderFolderNode = (
    node: FolderNodeView,
    surface: "desktop" | "mobile",
    hasAnyFolder: boolean
  ) => {
    const { folder, depth, subtreePublishedIds, directDocs, children } = node;
    const selectedInFolder = subtreePublishedIds.filter((id) =>
      selectedSet.has(id)
    ).length;
    const allFolderSelected =
      subtreePublishedIds.length > 0 &&
      selectedInFolder === subtreePublishedIds.length;
    const partialFolderSelected =
      selectedInFolder > 0 && selectedInFolder < subtreePublishedIds.length;

    const isExpanded = isSearchingScope || !collapsedNodes[folder.id];
    const branchId = `scope-folder-${surface}-${folder.id}`;

    return (
      <div
        key={folder.id}
        role="treeitem"
        aria-expanded={isExpanded}
        className="py-0.5"
      >
        <div className="flex items-center gap-0.5 rounded-[6px] px-1 py-1 hover:bg-[#ECEEF2]/80 transition-colors">
          <button
            type="button"
            onClick={() => !isSearchingScope && toggleCollapse(folder.id)}
            disabled={isSearchingScope}
            aria-expanded={isExpanded}
            aria-controls={branchId}
            aria-label={`${isExpanded ? "Lipat" : "Buka"} subfolder ${folder.name}`}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] text-[#575962] hover:bg-[#E5E7EB]/70 disabled:opacity-60 cursor-pointer"
          >
            {isExpanded ? (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            disabled={subtreePublishedIds.length === 0}
            onClick={() => onToggleProject(folder.projectId, subtreePublishedIds)}
            aria-pressed={allFolderSelected}
            aria-label={`Pilih semua dokumen published di subfolder ${folder.name}`}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] hover:bg-[#E5E7EB]/70 disabled:cursor-not-allowed cursor-pointer"
          >
            <span
              aria-hidden="true"
              className={`flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border transition-colors ${
                allFolderSelected || partialFolderSelected
                  ? "border-[#1868DB] bg-[#1868DB] text-[#FFFFFF]"
                  : "border-[#9CA3AF] bg-[#FFFFFF]"
              }`}
            >
              {allFolderSelected ? (
                <Check className="h-2.5 w-2.5 stroke-[2.75]" />
              ) : partialFolderSelected ? (
                <Minus className="h-2.5 w-2.5 stroke-[2.75]" />
              ) : null}
            </span>
          </button>

          <button
            type="button"
            onClick={() => !isSearchingScope && toggleCollapse(folder.id)}
            className="flex min-w-0 flex-1 items-center justify-between gap-1.5 py-0.5 text-left cursor-pointer"
          >
            <span className="flex min-w-0 items-center gap-1.5">
              {isExpanded ? (
                <FolderOpen
                  className="h-3.5 w-3.5 shrink-0 text-[#575962]"
                  aria-hidden="true"
                />
              ) : (
                <Folder
                  className="h-3.5 w-3.5 shrink-0 text-[#575962]"
                  aria-hidden="true"
                />
              )}
              <span className="text-[13px] font-medium truncate text-[#292A2E]">
                {folder.name}
              </span>
            </span>
            <span className="caption shrink-0 font-mono tabular-nums text-[#575962]">
              {selectedInFolder}/{subtreePublishedIds.length}
            </span>
          </button>

          {role === "admin" && (
            <div className="flex shrink-0 items-center">
              {depth < 3 && (
                <button
                  type="button"
                  onClick={() => onCreateFolder(folder.projectId, folder.id)}
                  aria-label={`Tambah subfolder di ${folder.name}`}
                  title="Tambah sub-subfolder"
                  className="flex h-6 w-6 items-center justify-center rounded-[4px] text-[#575962] hover:bg-[#E5E7EB]/70 hover:text-[#1559BC] cursor-pointer"
                >
                  <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setDeleteFolderTarget(folder)}
                aria-label={`Hapus subfolder ${folder.name}`}
                title="Hapus subfolder (dokumen dipindah ke induk)"
                className="flex h-6 w-6 items-center justify-center rounded-[4px] text-[#575962] hover:bg-[#FEF2F1] hover:text-[#B42318] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {isExpanded && (
          <div
            id={branchId}
            role="group"
            className="ml-[13px] mt-0.5 space-y-0.5 border-l border-[#D1D5DB] py-0.5 pl-2"
          >
            {children.map((child) =>
              renderFolderNode(child, surface, hasAnyFolder)
            )}
            {directDocs.map((doc) =>
              renderDocumentRow(doc, folder.projectId, hasAnyFolder)
            )}
            {children.length === 0 && directDocs.length === 0 && (
              <p className="caption px-2 py-1 text-[#666870]">
                Subfolder kosong.
              </p>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderSidebarContent = (surface: "desktop" | "mobile") => {
    const searchInputId = `scope-search-input-${surface}`;

    return (
      <div className="flex h-full flex-col bg-[#F7F8FA]">
        {/* Header + Scope Search */}
        <div className="border-b border-[#E5E7EB] px-4 py-3.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="label-lg text-[#292A2E]">Dynamic Scope</h2>
              <p className="caption mt-0.5 tabular-nums text-[#575962]">
                {activeCount} dari {publishedDocs.length} dokumen aktif di Qdrant
              </p>
            </div>
            <button
              type="button"
              onClick={onCloseMobile}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#575962] hover:bg-[#ECEEF2] hover:text-[#292A2E] lg:hidden cursor-pointer"
              aria-label="Tutup panel scope"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Search Input */}
          <div className="relative mt-3">
            <label htmlFor={searchInputId} className="sr-only">
              Cari project, subfolder, atau dokumen di Dynamic Scope
            </label>
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#575962]"
              aria-hidden="true"
            />
            <input
              id={searchInputId}
              type="text"
              value={scopeQuery}
              onChange={(e) => setScopeQuery(e.target.value)}
              placeholder="Cari project, folder, atau dokumen..."
              className="h-10 lg:h-9 w-full rounded-[6px] border border-[#D1D5DB] bg-[#FFFFFF] pl-8 pr-8 text-[13px] text-[#292A2E] placeholder:text-[#666870] hover:border-[#9CA3AF] focus-visible:border-[#1868DB] focus-visible:ring-2 focus-visible:ring-[#1868DB]/25 focus-visible:outline-none"
            />
            {scopeQuery.length > 0 && (
              <button
                type="button"
                onClick={() => setScopeQuery("")}
                aria-label="Hapus pencarian scope"
                className="absolute right-1 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#575962] hover:bg-[#F7F8FA] hover:text-[#292A2E] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Compact Scope & Worktree Toolbar */}
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onSelectAll}
                disabled={activeCount === publishedDocs.length}
                className="label-sm rounded-[6px] border border-[#D1D5DB] bg-[#FFFFFF] px-2.5 py-1 text-[#1559BC] hover:border-[#1868DB] hover:bg-[#EDF4FF] disabled:border-[#E5E7EB] disabled:bg-[#F7F8FA] disabled:text-[#666870] transition-colors cursor-pointer"
              >
                Pilih Semua
              </button>
              <button
                type="button"
                onClick={onClearAll}
                disabled={activeCount === 0}
                className="label-sm rounded-[6px] px-2 py-1 text-[#575962] hover:bg-[#ECEEF2] hover:text-[#292A2E] disabled:text-[#666870] transition-colors cursor-pointer"
              >
                Kosongkan
              </button>
            </div>

            <button
              type="button"
              onClick={handleToggleCollapseAll}
              disabled={isSearchingScope || projects.length === 0}
              className="label-sm rounded-[6px] px-2 py-1 text-[#575962] hover:bg-[#ECEEF2] hover:text-[#292A2E] disabled:text-[#666870] transition-colors cursor-pointer"
            >
              {allCollapsed ? "Buka Semua" : "Lipat Semua"}
            </button>
          </div>
        </div>

        {/* Collapsible Worktree Explorer */}
        <div className="flex-1 overflow-y-auto px-2 py-2.5">
          {visibleProjectTrees.length === 0 ? (
            <div className="rounded-[8px] border border-[#E5E7EB] bg-[#FFFFFF] p-3.5 text-center">
              <p className="body-sm text-[#575962]">
                Tidak ada project, folder, atau dokumen cocok dengan &ldquo;{scopeQuery.trim()}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => setScopeQuery("")}
                className="label-sm mt-2 rounded-[6px] border border-[#D1D5DB] bg-[#FFFFFF] px-3 py-1.5 text-[#1559BC] hover:border-[#1868DB] hover:bg-[#EDF4FF] cursor-pointer"
              >
                Reset pencarian
              </button>
            </div>
          ) : (
            <div
              role="tree"
              aria-label="Worktree project dan dokumen"
              className="space-y-1"
            >
              {visibleProjectTrees.map(
                ({
                  project,
                  projectPublishedIds,
                  rootFolders,
                  rootDocs,
                  hasAnyFolder,
                }) => {
                  const selectedInProject = projectPublishedIds.filter((id) =>
                    selectedSet.has(id)
                  ).length;

                  const allProjectSelected =
                    projectPublishedIds.length > 0 &&
                    selectedInProject === projectPublishedIds.length;
                  const partialProjectSelected =
                    selectedInProject > 0 &&
                    selectedInProject < projectPublishedIds.length;

                  const isExpanded =
                    isSearchingScope || !collapsedNodes[project.id];
                  const branchId = `scope-tree-${surface}-${project.id}`;

                  return (
                    <div
                      key={project.id}
                      role="treeitem"
                      aria-expanded={isExpanded}
                      className="py-0.5"
                    >
                      {/* Project Folder Row */}
                      <div className="flex items-center gap-1 rounded-[6px] px-1 py-1 hover:bg-[#ECEEF2]/80 transition-colors">
                        <button
                          type="button"
                          onClick={() =>
                            !isSearchingScope && toggleCollapse(project.id)
                          }
                          disabled={isSearchingScope}
                          aria-expanded={isExpanded}
                          aria-controls={branchId}
                          aria-label={`${isExpanded ? "Lipat" : "Buka"} folder ${project.name}`}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] text-[#575962] hover:bg-[#E5E7EB]/70 disabled:opacity-60 cursor-pointer"
                        >
                          {isExpanded ? (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>

                        <button
                          type="button"
                          disabled={projectPublishedIds.length === 0}
                          onClick={() =>
                            onToggleProject(project.id, projectPublishedIds)
                          }
                          aria-pressed={allProjectSelected}
                          aria-label={`Pilih semua dokumen published di ${project.name}`}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] hover:bg-[#E5E7EB]/70 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <span
                            aria-hidden="true"
                            className={`flex h-4 w-4 items-center justify-center rounded-[4px] border transition-colors ${
                              allProjectSelected || partialProjectSelected
                                ? "border-[#1868DB] bg-[#1868DB] text-[#FFFFFF]"
                                : "border-[#9CA3AF] bg-[#FFFFFF]"
                            }`}
                          >
                            {allProjectSelected ? (
                              <Check className="h-3 w-3 stroke-[2.75]" />
                            ) : partialProjectSelected ? (
                              <Minus className="h-3 w-3 stroke-[2.75]" />
                            ) : null}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            !isSearchingScope && toggleCollapse(project.id)
                          }
                          className="flex min-w-0 flex-1 items-center justify-between gap-2 py-0.5 text-left cursor-pointer"
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            {isExpanded ? (
                              <FolderOpen
                                className={`h-4 w-4 shrink-0 ${projectFolderColor(project.color)}`}
                                aria-hidden="true"
                              />
                            ) : (
                              <Folder
                                className={`h-4 w-4 shrink-0 ${projectFolderColor(project.color)}`}
                                aria-hidden="true"
                              />
                            )}
                            <span className="label-sm truncate font-semibold text-[#292A2E]">
                              {project.name}
                            </span>
                          </span>
                          <span className="caption shrink-0 font-mono tabular-nums text-[#575962]">
                            {selectedInProject}/{projectPublishedIds.length}
                          </span>
                        </button>

                        {role === "admin" && (
                          <button
                            type="button"
                            onClick={() => onCreateFolder(project.id, null)}
                            aria-label={`Tambah subfolder di ${project.name}`}
                            title="Tambah subfolder"
                            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[4px] text-[#575962] hover:bg-[#E5E7EB]/70 hover:text-[#1559BC] cursor-pointer"
                          >
                            <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>

                      {/* Indented Worktree Branch: Subfolders first, then root docs */}
                      {isExpanded && (
                        <div
                          id={branchId}
                          role="group"
                          className="ml-[17px] mt-0.5 space-y-0.5 border-l border-[#D1D5DB] py-0.5 pl-2.5"
                        >
                          {rootFolders.map((node) =>
                            renderFolderNode(node, surface, hasAnyFolder)
                          )}
                          {rootDocs.map((doc) =>
                            renderDocumentRow(doc, project.id, hasAnyFolder)
                          )}
                          {rootFolders.length === 0 && rootDocs.length === 0 && (
                            <p className="caption px-2 py-1.5 text-[#575962]">
                              Belum ada dokumen pada project ini.
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  );
                }
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-[300px] xl:w-[320px] shrink-0 border-r border-[#E5E7EB] bg-[#F7F8FA] lg:block">
        <div className="sticky top-[68px] h-[calc(100vh-68px)]">
          {renderSidebarContent("desktop")}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Dynamic Scope"
          className="fixed inset-0 z-40 flex bg-[#292A2E]/40 lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseMobile();
          }}
        >
          <aside className="h-full w-[86vw] max-w-[340px] border-r border-[#E5E7EB] bg-[#F7F8FA] shadow-[0_12px_32px_rgba(41,42,46,0.16)]">
            {renderSidebarContent("mobile")}
          </aside>
        </div>
      )}

      {/* Delete Subfolder Confirmation Modal */}
      <Modal
        open={Boolean(deleteFolderTarget)}
        onClose={() => !isDeletingFolder && setDeleteFolderTarget(null)}
        title="Hapus Subfolder"
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-[8px] border border-[#D04437]/40 bg-[#FEF2F1] p-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-[#B42318]"
              aria-hidden="true"
            />
            <div className="body-sm min-w-0 text-[#292A2E]">
              Subfolder{" "}
              <span className="font-medium break-words [overflow-wrap:anywhere]">
                {deleteFolderTarget?.name}
              </span>{" "}
              akan dihapus. Seluruh dokumen dan sub-subfolder di dalamnya akan
              dipindahkan ke folder induk atau level root project tanpa menghapus
              dokumen.
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              variant="tertiary"
              onClick={() => setDeleteFolderTarget(null)}
              disabled={isDeletingFolder}
            >
              Batal
            </Button>
            <Button
              variant="danger"
              onClick={handleConfirmDeleteFolder}
              disabled={isDeletingFolder}
            >
              {isDeletingFolder ? "Menghapus..." : "Hapus Subfolder"}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
