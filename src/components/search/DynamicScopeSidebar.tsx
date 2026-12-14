"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Building2,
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
import {
  ORG_LEVEL_SHORT,
  canManageUnit,
  getDescendantUnitIds,
} from "@/lib/org-access";
import type {
  DemoPersona,
  DocumentRecord,
  FolderRecord,
  OrgUnitRecord,
  ProjectColor,
  ProjectRecord,
} from "@/lib/types";

interface DynamicScopeSidebarProps {
  orgUnits: OrgUnitRecord[];
  activePersona: DemoPersona;
  projects: ProjectRecord[];
  folders: FolderRecord[];
  documents: DocumentRecord[];
  selectedDocIds: string[];
  onToggleDoc: (docId: string) => void;
  onToggleDocGroup: (publishedDocIds: string[]) => void;
  onApplyPresetScope: (publishedDocIds: string[], label: string) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
  onCreateFolder: (projectId: string, parentId: string | null) => void;
  onDeleteFolder: (folder: FolderRecord) => Promise<void>;
  onMoveDocument: (docId: string, folderId: string | null) => Promise<void>;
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

interface ProjectTreeView {
  project: ProjectRecord;
  canManageProject: boolean;
  projectPublishedIds: string[];
  rootFolders: FolderNodeView[];
  rootDocs: DocumentRecord[];
  projectMatches: boolean;
  hasAnyFolder: boolean;
}

interface OrgNodeView {
  unit: OrgUnitRecord;
  children: OrgNodeView[];
  directProjects: ProjectTreeView[];
  subtreePublishedIds: string[];
  unitMatches: boolean;
}

function projectFolderColor(color: ProjectColor): string {
  switch (color) {
    case "primary":
      return "text-[#0066AE]";
    case "neutral":
      return "text-[#18181B]";
    case "muted":
    default:
      return "text-[#52525B]";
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
        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0066AE]"
        aria-hidden="true"
      />
    );
  }
  return (
    <FileText
      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#52525B]"
      aria-hidden="true"
    />
  );
}

export function DynamicScopeSidebar({
  orgUnits,
  activePersona,
  projects,
  folders,
  documents,
  selectedDocIds,
  onToggleDoc,
  onToggleDocGroup,
  onApplyPresetScope,
  onSelectAll,
  onClearAll,
  onCreateFolder,
  onDeleteFolder,
  onMoveDocument,
  mobileOpen,
  onCloseMobile,
}: DynamicScopeSidebarProps) {
  const [scopeQuery, setScopeQuery] = useState("");
  const [viewMode, setViewMode] = useState<"org_tree" | "by_scope">("org_tree");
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

  const orgUnitMap = useMemo(
    () => new Map(orgUnits.map((u) => [u.id, u])),
    [orgUnits]
  );

  const folderOptionsByProject = useMemo(() => {
    const map = new Map<string, ReturnType<typeof buildFolderOptionsForProject>>();
    for (const p of projects) {
      map.set(p.id, buildFolderOptionsForProject(folders, p.id));
    }
    return map;
  }, [projects, folders]);

  // Quick Scope Presets (real document subsets for active persona)
  const presets = useMemo(() => {
    const companyIds = publishedDocs
      .filter((d) => d.visibilityLevel === "company")
      .map((d) => d.id);

    const mySubtreeIds = new Set(
      getDescendantUnitIds(orgUnits, activePersona.orgUnitId)
    );
    const myUnitDocIds = publishedDocs
      .filter((d) => mySubtreeIds.has(d.ownerUnitId))
      .map((d) => d.id);

    const crossBureauIds = publishedDocs
      .filter((d) =>
        ["org-bur-saq", "org-bur-uat", "org-bur-ba"].includes(d.ownerUnitId)
      )
      .map((d) => d.id);

    const items = [
      {
        id: "all",
        label: "Semua",
        docIds: publishedDocs.map((d) => d.id),
      },
      {
        id: "company",
        label: "Company",
        docIds: companyIds,
      },
    ];

    if (activePersona.role !== "super_admin") {
      items.push({
        id: "my-unit",
        label: activePersona.unitName,
        docIds: myUnitDocIds,
      });
    }

    if (crossBureauIds.length > 0) {
      items.push({
        id: "cross-bureau",
        label: "SAQ / UAT / BA",
        docIds: crossBureauIds,
      });
    }

    return items.filter((item) => item.docIds.length > 0 || item.id === "all");
  }, [publishedDocs, orgUnits, activePersona]);

  // Build visible project trees + 6-level enterprise org tree
  const { visibleOrgTree, visibleScopeGroups, allCollapsibleIds } = useMemo(() => {
    const matchesDoc = (doc: DocumentRecord) => {
      const unitName = (orgUnitMap.get(doc.ownerUnitId)?.name ?? "").toLowerCase();
      return (
        doc.title.toLowerCase().includes(trimmedQuery) ||
        formatSearchLabel(doc.format).includes(trimmedQuery) ||
        doc.status.toLowerCase().includes(trimmedQuery) ||
        doc.visibilityLevel.toLowerCase().includes(trimmedQuery) ||
        unitName.includes(trimmedQuery)
      );
    };

    const projectTreesByUnit = new Map<string, ProjectTreeView[]>();
    const collapsibleIds: string[] = [];

    for (const project of projects) {
      const canManageProject = canManageUnit(
        activePersona,
        project.orgUnitId,
        orgUnits
      );

      const projectDocs = documents.filter((d) => d.projectId === project.id);

      // Sembunyikan project kosong milik unit lain agar worktree tetap bersih
      if (projectDocs.length === 0 && !canManageProject) {
        continue;
      }

      const projectFolders = folders
        .filter((f) => f.projectId === project.id)
        .sort((a, b) => a.name.localeCompare(b.name, "id-ID"));
      const projectFolderIds = new Set(projectFolders.map((f) => f.id));

      const projectPublishedIds = projectDocs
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
      for (const doc of projectDocs) {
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

          if (!canManageProject && subtreePublishedIds.length === 0) {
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

          collapsibleIds.push(folder.id);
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

      if (
        isSearchingScope &&
        !projectMatches &&
        rootFolders.length === 0 &&
        rootDocs.length === 0
      ) {
        continue;
      }

      collapsibleIds.push(project.id);
      const list = projectTreesByUnit.get(project.orgUnitId) ?? [];
      list.push({
        project,
        canManageProject,
        projectPublishedIds,
        rootFolders,
        rootDocs,
        projectMatches,
        hasAnyFolder: projectFolders.length > 0,
      });
      projectTreesByUnit.set(project.orgUnitId, list);
    }

    const unitsByParent = new Map<string | null, OrgUnitRecord[]>();
    for (const unit of orgUnits) {
      const parentKey =
        unit.parentId && orgUnitMap.has(unit.parentId) ? unit.parentId : null;
      const list = unitsByParent.get(parentKey) ?? [];
      list.push(unit);
      unitsByParent.set(parentKey, list);
    }

    const buildOrgNodes = (
      parentId: string | null,
      visited: Set<string>
    ): OrgNodeView[] => {
      const childrenUnits = (unitsByParent.get(parentId) ?? []).sort(
        (a, b) => a.sortOrder - b.sortOrder
      );
      const nodes: OrgNodeView[] = [];

      for (const unit of childrenUnits) {
        if (visited.has(unit.id)) continue;
        visited.add(unit.id);

        const childNodes = buildOrgNodes(unit.id, visited);
        const directProjects = projectTreesByUnit.get(unit.id) ?? [];
        const subtreePublishedIds = [
          ...directProjects.flatMap((p) => p.projectPublishedIds),
          ...childNodes.flatMap((c) => c.subtreePublishedIds),
        ];
        const unitMatches =
          isSearchingScope &&
          (unit.name.toLowerCase().includes(trimmedQuery) ||
            unit.code.toLowerCase().includes(trimmedQuery));

        if (directProjects.length === 0 && childNodes.length === 0) {
          continue;
        }

        collapsibleIds.push(unit.id);
        nodes.push({
          unit,
          children: childNodes,
          directProjects,
          subtreePublishedIds,
          unitMatches,
        });
      }

      return nodes;
    };

    const orgTree = buildOrgNodes(null, new Set());

    // Build flat "By Scope" grouping
    const scopeBuckets: Array<{
      id: string;
      title: string;
      subtitle: string;
      docs: DocumentRecord[];
    }> = [
      {
        id: "scope-company",
        title: "Company-Wide",
        subtitle: "Berlaku untuk seluruh perusahaan",
        docs: [],
      },
      {
        id: "scope-hierarchy",
        title: "Division & Sub-Division",
        subtitle: "Dibagikan berjenjang di grup/divisi",
        docs: [],
      },
      {
        id: "scope-targeted",
        title: "Targeted Lintas Unit",
        subtitle: "Dibagikan spesifik ke unit terpilih",
        docs: [],
      },
      {
        id: "scope-internal",
        title: "Internal Team & Bureau",
        subtitle: "Khusus internal tim atau bureau pemilik",
        docs: [],
      },
    ];

    for (const doc of documents) {
      if (isSearchingScope && !matchesDoc(doc)) {
        const projName = (
          projects.find((p) => p.id === doc.projectId)?.name ?? ""
        ).toLowerCase();
        if (!projName.includes(trimmedQuery)) continue;
      }

      if (doc.visibilityLevel === "company") {
        scopeBuckets[0].docs.push(doc);
      } else if (
        doc.visibilityLevel === "group" ||
        doc.visibilityLevel === "division" ||
        doc.visibilityLevel === "sub_division"
      ) {
        scopeBuckets[1].docs.push(doc);
      } else if (doc.visibilityLevel === "targeted") {
        scopeBuckets[2].docs.push(doc);
      } else {
        scopeBuckets[3].docs.push(doc);
      }
    }

    return {
      visibleOrgTree: orgTree,
      visibleScopeGroups: scopeBuckets.filter((b) => b.docs.length > 0),
      allCollapsibleIds: collapsibleIds,
    };
  }, [
    orgUnits,
    orgUnitMap,
    projects,
    folders,
    documents,
    activePersona,
    isSearchingScope,
    trimmedQuery,
  ]);

  const allCollapsed =
    allCollapsibleIds.length > 0 &&
    allCollapsibleIds.every((id) => Boolean(collapsedNodes[id]));

  const handleToggleCollapseAll = () => {
    if (allCollapsed) {
      setCollapsedNodes({});
      return;
    }
    const next: Record<string, boolean> = {};
    for (const id of allCollapsibleIds) {
      next[id] = true;
    }
    setCollapsedNodes(next);
  };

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

  const renderTriStateButton = (
    docIds: string[],
    ariaLabel: string,
    size: "sm" | "md" = "sm"
  ) => {
    const selectedInGroup = docIds.filter((id) => selectedSet.has(id)).length;
    const allSelected =
      docIds.length > 0 && selectedInGroup === docIds.length;
    const partialSelected =
      selectedInGroup > 0 && selectedInGroup < docIds.length;

    const boxSize =
      size === "md"
        ? "h-4 w-4 rounded-[4px]"
        : "h-4 w-4 lg:h-3.5 lg:w-3.5 rounded-[3px]";
    const iconSize = size === "md" ? "h-3 w-3" : "h-3 w-3 lg:h-2.5 lg:w-2.5";

    return (
      <button
        type="button"
        disabled={docIds.length === 0}
        onClick={() => onToggleDocGroup(docIds)}
        aria-pressed={allSelected}
        aria-label={ariaLabel}
        className="flex h-9 w-9 lg:h-6 lg:w-6 shrink-0 items-center justify-center rounded-[4px] hover:bg-[#E4E6EB]/70 disabled:cursor-not-allowed cursor-pointer"
      >
        <span
          aria-hidden="true"
          className={`flex ${boxSize} items-center justify-center border transition-colors ${
            allSelected || partialSelected
              ? "border-[#0066AE] bg-[#0066AE] text-[#FFFFFF]"
              : "border-[#9CA3AF] bg-[#FFFFFF]"
          }`}
        >
          {allSelected ? (
            <Check className={`${iconSize} stroke-[2.75]`} />
          ) : partialSelected ? (
            <Minus className={`${iconSize} stroke-[2.75]`} />
          ) : null}
        </span>
      </button>
    );
  };

  const renderDocumentRow = (
    doc: DocumentRecord,
    projectId: string,
    hasAnyFolder: boolean,
    canManageProject: boolean,
    showUnitTag = false
  ) => {
    const isDraft = doc.status === "draft";
    const isChecked = !isDraft && selectedSet.has(doc.id);
    const isMovingThis = movingDocId === doc.id;
    const isSavingMove = savingMoveDocId === doc.id;
    const folderOptions = folderOptionsByProject.get(projectId) ?? [];
    const ownerUnit = orgUnitMap.get(doc.ownerUnitId);

    return (
      <div
        key={doc.id}
        className={`min-h-[42px] lg:min-h-0 rounded-[6px] px-2 py-2 lg:py-1.5 transition-colors ${
          isDraft
            ? "text-[#52525B]"
            : isChecked
            ? "bg-[#FFFFFF] text-[#18181B] ring-1 ring-[#E4E6EB]"
            : "text-[#52525B] hover:bg-[#ECEEF1]/70"
        }`}
      >
        <div className="flex items-start gap-1.5">
          {isDraft ? (
            <div
              className="flex min-w-0 flex-1 items-start gap-2"
              title="Dokumen Draft hanya tersimpan di PostgreSQL dan tidak masuk index Qdrant."
            >
              <Lock
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#52525B]"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] leading-[17px] line-clamp-2 break-words [overflow-wrap:anywhere] text-[#52525B]">
                  {doc.title}
                </p>
                <p className="mt-0.5 text-[11px] text-[#65656F]">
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
                className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded-[4px] border-[#9CA3AF] accent-[#0066AE] cursor-pointer"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start gap-1.5">
                  <FormatIcon format={doc.format} />
                  <span className="text-[12.5px] leading-[17px] line-clamp-2 break-words [overflow-wrap:anywhere] text-[#18181B]">
                    {doc.title}
                  </span>
                </div>
                <div className="mt-0.5 flex flex-wrap items-center gap-1 text-[11px] text-[#52525B]">
                  {showUnitTag && ownerUnit && (
                    <>
                      <span className="font-medium text-[#18181B]">
                        {ownerUnit.name}
                      </span>
                      <span aria-hidden="true">·</span>
                    </>
                  )}
                  <span>
                    {doc.format === "postman"
                      ? "Postman"
                      : doc.format === "pdf"
                      ? "PDF"
                      : "MD"}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {doc.chunkCount} ch
                  </span>
                </div>
              </div>
            </label>
          )}

          {canManageProject && hasAnyFolder && (
            <button
              type="button"
              onClick={() => setMovingDocId(isMovingThis ? null : doc.id)}
              disabled={isSavingMove}
              aria-expanded={isMovingThis}
              aria-label={`Pindah subfolder untuk ${doc.title}`}
              title="Pindah ke subfolder"
              className="flex h-8 w-8 lg:h-6 lg:w-6 shrink-0 items-center justify-center rounded-[4px] text-[#52525B] hover:bg-[#E4E6EB]/70 hover:text-[#00528C] cursor-pointer"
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
        {canManageProject && isMovingThis && (
          <div className="mt-2 flex items-center gap-1.5 border-t border-[#E4E6EB] pt-2">
            <select
              aria-label={`Pilih subfolder tujuan untuk ${doc.title}`}
              value={doc.folderId ?? ""}
              disabled={isSavingMove}
              onChange={(e) => handleConfirmMove(doc.id, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") setMovingDocId(null);
              }}
              className="h-8 min-w-0 flex-1 rounded-[6px] border border-[#CFD4DC] bg-[#FFFFFF] px-2 text-[12px] text-[#18181B] focus-visible:border-[#0066AE] focus-visible:outline-none"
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
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] text-[#52525B] hover:bg-[#ECEEF1] cursor-pointer"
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
    hasAnyFolder: boolean,
    canManageProject: boolean
  ) => {
    const { folder, depth, subtreePublishedIds, directDocs, children } = node;
    const selectedInFolder = subtreePublishedIds.filter((id) =>
      selectedSet.has(id)
    ).length;

    const isExpanded = isSearchingScope || !collapsedNodes[folder.id];
    const branchId = `scope-folder-${surface}-${folder.id}`;

    return (
      <div
        key={folder.id}
        role="treeitem"
        aria-expanded={isExpanded}
        className="py-0.5"
      >
        <div className="flex min-h-[42px] lg:min-h-0 items-center gap-0.5 rounded-[6px] px-1 py-1 hover:bg-[#ECEEF1]/80 transition-colors">
          <button
            type="button"
            onClick={() => !isSearchingScope && toggleCollapse(folder.id)}
            disabled={isSearchingScope}
            aria-expanded={isExpanded}
            aria-controls={branchId}
            aria-label={`${isExpanded ? "Lipat" : "Buka"} subfolder ${folder.name}`}
            className="flex h-9 w-8 lg:h-6 lg:w-5 shrink-0 items-center justify-center rounded-[4px] text-[#52525B] hover:bg-[#E4E6EB]/70 disabled:opacity-60 cursor-pointer"
          >
            {isExpanded ? (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          {renderTriStateButton(
            subtreePublishedIds,
            `Pilih semua dokumen published di subfolder ${folder.name}`
          )}

          <button
            type="button"
            onClick={() => !isSearchingScope && toggleCollapse(folder.id)}
            className="flex min-w-0 flex-1 items-center justify-between gap-1.5 py-0.5 text-left cursor-pointer"
          >
            <span className="flex min-w-0 items-center gap-1.5">
              {isExpanded ? (
                <FolderOpen
                  className="h-3.5 w-3.5 shrink-0 text-[#52525B]"
                  aria-hidden="true"
                />
              ) : (
                <Folder
                  className="h-3.5 w-3.5 shrink-0 text-[#52525B]"
                  aria-hidden="true"
                />
              )}
              <span className="text-[12.5px] font-medium truncate text-[#18181B]">
                {folder.name}
              </span>
            </span>
            <span className="caption shrink-0 font-mono tabular-nums text-[#52525B]">
              {selectedInFolder}/{subtreePublishedIds.length}
            </span>
          </button>

          {canManageProject && (
            <div className="flex shrink-0 items-center">
              {depth < 3 && (
                <button
                  type="button"
                  onClick={() => onCreateFolder(folder.projectId, folder.id)}
                  aria-label={`Tambah subfolder di ${folder.name}`}
                  title="Tambah sub-subfolder"
                  className="flex h-8 w-8 lg:h-6 lg:w-6 items-center justify-center rounded-[4px] text-[#52525B] hover:bg-[#E4E6EB]/70 hover:text-[#00528C] cursor-pointer"
                >
                  <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setDeleteFolderTarget(folder)}
                aria-label={`Hapus subfolder ${folder.name}`}
                title="Hapus subfolder"
                className="flex h-8 w-8 lg:h-6 lg:w-6 items-center justify-center rounded-[4px] text-[#52525B] hover:bg-[#FEF2F1] hover:text-[#B42318] cursor-pointer"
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
            className="ml-2.5 mt-0.5 space-y-0.5 border-l border-[#E4E6EB] py-0.5 pl-2"
          >
            {children.map((child) =>
              renderFolderNode(child, surface, hasAnyFolder, canManageProject)
            )}
            {directDocs.map((doc) =>
              renderDocumentRow(
                doc,
                folder.projectId,
                hasAnyFolder,
                canManageProject
              )
            )}
            {children.length === 0 && directDocs.length === 0 && (
              <p className="caption px-2 py-1 text-[#65656F]">
                Subfolder kosong.
              </p>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderProjectNode = (
    projNode: ProjectTreeView,
    surface: "desktop" | "mobile"
  ) => {
    const {
      project,
      canManageProject,
      projectPublishedIds,
      rootFolders,
      rootDocs,
      hasAnyFolder,
    } = projNode;

    const selectedInProject = projectPublishedIds.filter((id) =>
      selectedSet.has(id)
    ).length;
    const isExpanded = isSearchingScope || !collapsedNodes[project.id];
    const branchId = `scope-tree-${surface}-${project.id}`;

    return (
      <div
        key={project.id}
        role="treeitem"
        aria-expanded={isExpanded}
        className="py-0.5"
      >
        <div className="flex min-h-[42px] lg:min-h-0 items-center gap-0.5 rounded-[6px] px-1 py-1 hover:bg-[#ECEEF1]/80 transition-colors">
          <button
            type="button"
            onClick={() => !isSearchingScope && toggleCollapse(project.id)}
            disabled={isSearchingScope}
            aria-expanded={isExpanded}
            aria-controls={branchId}
            aria-label={`${isExpanded ? "Lipat" : "Buka"} space ${project.name}`}
            className="flex h-9 w-8 lg:h-6 lg:w-5 shrink-0 items-center justify-center rounded-[4px] text-[#52525B] hover:bg-[#E4E6EB]/70 disabled:opacity-60 cursor-pointer"
          >
            {isExpanded ? (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          {renderTriStateButton(
            projectPublishedIds,
            `Pilih semua dokumen published di ${project.name}`
          )}

          <button
            type="button"
            onClick={() => !isSearchingScope && toggleCollapse(project.id)}
            className="flex min-w-0 flex-1 items-center justify-between gap-1.5 py-0.5 text-left cursor-pointer"
          >
            <span className="flex min-w-0 items-center gap-1.5">
              {isExpanded ? (
                <FolderOpen
                  className={`h-3.5 w-3.5 shrink-0 ${projectFolderColor(project.color)}`}
                  aria-hidden="true"
                />
              ) : (
                <Folder
                  className={`h-3.5 w-3.5 shrink-0 ${projectFolderColor(project.color)}`}
                  aria-hidden="true"
                />
              )}
              <span className="text-[12.5px] font-semibold truncate text-[#18181B]">
                {project.name}
              </span>
            </span>
            <span className="caption shrink-0 font-mono tabular-nums text-[#52525B]">
              {selectedInProject}/{projectPublishedIds.length}
            </span>
          </button>

          {canManageProject && (
            <button
              type="button"
              onClick={() => onCreateFolder(project.id, null)}
              aria-label={`Tambah subfolder di ${project.name}`}
              title="Tambah subfolder"
              className="flex h-8 w-8 lg:h-6 lg:w-6 shrink-0 items-center justify-center rounded-[4px] text-[#52525B] hover:bg-[#E4E6EB]/70 hover:text-[#00528C] cursor-pointer"
            >
              <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {isExpanded && (
          <div
            id={branchId}
            role="group"
            className="ml-2.5 mt-0.5 space-y-0.5 border-l border-[#E4E6EB] py-0.5 pl-2"
          >
            {rootFolders.map((node) =>
              renderFolderNode(node, surface, hasAnyFolder, canManageProject)
            )}
            {rootDocs.map((doc) =>
              renderDocumentRow(doc, project.id, hasAnyFolder, canManageProject)
            )}
            {rootFolders.length === 0 && rootDocs.length === 0 && (
              <p className="caption px-2 py-1 text-[#65656F]">
                Belum ada dokumen.
              </p>
            )}
          </div>
        )}
      </div>
    );
  };

  const renderOrgNode = (
    node: OrgNodeView,
    surface: "desktop" | "mobile",
    depth: number
  ) => {
    const { unit, children, directProjects, subtreePublishedIds } = node;
    const selectedInUnit = subtreePublishedIds.filter((id) =>
      selectedSet.has(id)
    ).length;

    const isExpanded = isSearchingScope || !collapsedNodes[unit.id];
    const branchId = `scope-org-${surface}-${unit.id}`;
    const isMyUnit = unit.id === activePersona.orgUnitId;

    return (
      <div
        key={unit.id}
        role="treeitem"
        aria-expanded={isExpanded}
        className="py-0.5"
      >
        <div
          className={`flex min-h-[42px] lg:min-h-0 items-center gap-0.5 rounded-[6px] px-1 py-1 transition-colors ${
            isMyUnit ? "bg-[#EBF4FB]/65" : "hover:bg-[#ECEEF1]/80"
          }`}
        >
          <button
            type="button"
            onClick={() => !isSearchingScope && toggleCollapse(unit.id)}
            disabled={isSearchingScope}
            aria-expanded={isExpanded}
            aria-controls={branchId}
            aria-label={`${isExpanded ? "Lipat" : "Buka"} unit ${unit.name}`}
            className="flex h-9 w-8 lg:h-6 lg:w-5 shrink-0 items-center justify-center rounded-[4px] text-[#52525B] hover:bg-[#E4E6EB]/70 disabled:opacity-60 cursor-pointer"
          >
            {isExpanded ? (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          {renderTriStateButton(
            subtreePublishedIds,
            `Pilih semua dokumen published di ${unit.name}`
          )}

          <button
            type="button"
            onClick={() => !isSearchingScope && toggleCollapse(unit.id)}
            className="flex min-w-0 flex-1 items-center justify-between gap-1.5 py-0.5 text-left cursor-pointer"
          >
            <span className="flex min-w-0 items-center gap-1.5">
              {depth === 0 && (
                <Building2
                  className="h-3.5 w-3.5 shrink-0 text-[#00528C]"
                  aria-hidden="true"
                />
              )}
              <span className="shrink-0 font-mono text-[11px] text-[#65656F]">
                {ORG_LEVEL_SHORT[unit.level]}
              </span>
              <span
                className={`truncate text-[12.5px] ${
                  isMyUnit
                    ? "font-semibold text-[#00528C]"
                    : depth <= 1
                    ? "font-semibold text-[#18181B]"
                    : "font-medium text-[#18181B]"
                }`}
                title={`${unit.name} (${unit.code})`}
              >
                {unit.name}
              </span>
            </span>
            <span className="caption shrink-0 font-mono tabular-nums text-[#52525B]">
              {selectedInUnit}/{subtreePublishedIds.length}
            </span>
          </button>
        </div>

        {isExpanded && (
          <div
            id={branchId}
            role="group"
            className="ml-2 mt-0.5 space-y-0.5 border-l border-[#E4E6EB] py-0.5 pl-1.5"
          >
            {children.map((child) => renderOrgNode(child, surface, depth + 1))}
            {directProjects.map((projNode) =>
              renderProjectNode(projNode, surface)
            )}
          </div>
        )}
      </div>
    );
  };

  const renderSidebarContent = (surface: "desktop" | "mobile") => {
    const searchInputId = `scope-search-input-${surface}`;

    return (
      <div className="flex h-full flex-col bg-[#F6F7F9]">
        {/* Header + Scope Search */}
        <div className="border-b border-[#E4E6EB] px-3.5 py-3.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h2 className="label-lg text-[#18181B]">Dynamic Scope</h2>
              <p className="caption mt-0.5 tabular-nums text-[#52525B]">
                {activeCount} dari {publishedDocs.length} dokumen aktif di Qdrant
              </p>
            </div>
            <button
              type="button"
              onClick={onCloseMobile}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[6px] text-[#52525B] hover:bg-[#ECEEF1] hover:text-[#18181B] lg:hidden cursor-pointer"
              aria-label="Tutup panel scope"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Search Input */}
          <div className="relative mt-2.5">
            <label htmlFor={searchInputId} className="sr-only">
              Cari unit, project, folder, atau dokumen di Dynamic Scope
            </label>
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#52525B]"
              aria-hidden="true"
            />
            <input
              id={searchInputId}
              type="text"
              value={scopeQuery}
              onChange={(e) => setScopeQuery(e.target.value)}
              placeholder="Cari unit, project, atau dokumen..."
              className="h-10 lg:h-9 w-full rounded-[6px] border border-[#CFD4DC] bg-[#FFFFFF] pl-8 pr-8 text-[13px] text-[#18181B] placeholder:text-[#65656F] hover:border-[#9CA3AF] focus-visible:border-[#0066AE] focus-visible:ring-2 focus-visible:ring-[#0066AE]/25 focus-visible:outline-none"
            />
            {scopeQuery.length > 0 && (
              <button
                type="button"
                onClick={() => setScopeQuery("")}
                aria-label="Hapus pencarian scope"
                className="absolute right-1 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-[6px] text-[#52525B] hover:bg-[#F6F7F9] hover:text-[#18181B] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* View Mode Toggle (Org Tree vs By Scope) */}
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <div
              role="group"
              aria-label="Mode tampilan worktree"
              className="inline-flex rounded-[6px] border border-[#CFD4DC] bg-[#FFFFFF] p-0.5"
            >
              <button
                type="button"
                aria-pressed={viewMode === "org_tree"}
                onClick={() => setViewMode("org_tree")}
                className={`label-sm rounded-[4px] px-2.5 py-1 transition-colors cursor-pointer ${
                  viewMode === "org_tree"
                    ? "bg-[#EBF4FB] text-[#00528C]"
                    : "text-[#52525B] hover:text-[#18181B]"
                }`}
              >
                Org Tree
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "by_scope"}
                onClick={() => setViewMode("by_scope")}
                className={`label-sm rounded-[4px] px-2.5 py-1 transition-colors cursor-pointer ${
                  viewMode === "by_scope"
                    ? "bg-[#EBF4FB] text-[#00528C]"
                    : "text-[#52525B] hover:text-[#18181B]"
                }`}
              >
                By Scope
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onSelectAll}
                disabled={activeCount === publishedDocs.length}
                className="label-sm rounded-[6px] px-2 py-1 text-[#00528C] hover:bg-[#EBF4FB] disabled:text-[#65656F] transition-colors cursor-pointer"
              >
                Semua
              </button>
              <button
                type="button"
                onClick={onClearAll}
                disabled={activeCount === 0}
                className="label-sm rounded-[6px] px-2 py-1 text-[#52525B] hover:bg-[#ECEEF1] hover:text-[#18181B] disabled:text-[#65656F] transition-colors cursor-pointer"
              >
                Kosongkan
              </button>
            </div>
          </div>

          {/* Quick Scope Presets + Collapse All */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
            <div className="flex flex-wrap items-center gap-1">
              {presets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    onApplyPresetScope(preset.docIds, preset.label)
                  }
                  className="rounded-[6px] border border-[#CFD4DC] bg-[#FFFFFF] px-2.5 py-1 text-[11.5px] font-medium text-[#52525B] hover:border-[#0066AE] hover:text-[#00528C] transition-colors cursor-pointer"
                >
                  {preset.label} ({preset.docIds.length})
                </button>
              ))}
            </div>

            {viewMode === "org_tree" && (
              <button
                type="button"
                onClick={handleToggleCollapseAll}
                disabled={isSearchingScope || allCollapsibleIds.length === 0}
                className="text-[11px] font-medium text-[#52525B] hover:text-[#18181B] disabled:text-[#65656F] cursor-pointer"
              >
                {allCollapsed ? "Buka Semua" : "Lipat Semua"}
              </button>
            )}
          </div>
        </div>

        {/* Collapsible Enterprise Worktree or By Scope Explorer */}
        <div className="flex-1 overflow-y-auto px-2 py-2.5">
          {viewMode === "org_tree" ? (
            visibleOrgTree.length === 0 ? (
              <div className="rounded-[8px] border border-[#E4E6EB] bg-[#FFFFFF] p-3.5 text-center">
                <p className="body-sm text-[#52525B]">
                  {isSearchingScope
                    ? `Tidak ada unit, project, atau dokumen cocok dengan "${scopeQuery.trim()}".`
                    : "Belum ada dokumen pada cakupan akses persona ini."}
                </p>
                {isSearchingScope && (
                  <button
                    type="button"
                    onClick={() => setScopeQuery("")}
                    className="label-sm mt-2 rounded-[6px] border border-[#CFD4DC] bg-[#FFFFFF] px-3 py-1.5 text-[#00528C] hover:border-[#0066AE] hover:bg-[#EBF4FB] cursor-pointer"
                  >
                    Reset pencarian
                  </button>
                )}
              </div>
            ) : (
              <div
                role="tree"
                aria-label="Worktree organisasi 6 level dan dokumen"
                className="space-y-0.5"
              >
                {visibleOrgTree.map((node) => renderOrgNode(node, surface, 0))}
              </div>
            )
          ) : visibleScopeGroups.length === 0 ? (
            <div className="rounded-[8px] border border-[#E4E6EB] bg-[#FFFFFF] p-3.5 text-center">
              <p className="body-sm text-[#52525B]">
                Tidak ada dokumen cocok pada filter scope ini.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {visibleScopeGroups.map((group) => {
                const groupPublishedIds = group.docs
                  .filter((d) => d.status === "published")
                  .map((d) => d.id);
                const selectedInGroup = groupPublishedIds.filter((id) =>
                  selectedSet.has(id)
                ).length;

                return (
                  <div key={group.id} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 px-1">
                      <div className="flex min-w-0 items-center gap-1.5">
                        {renderTriStateButton(
                          groupPublishedIds,
                          `Pilih semua dokumen pada ${group.title}`
                        )}
                        <div className="min-w-0">
                          <p className="label-sm truncate font-semibold text-[#18181B]">
                            {group.title}
                          </p>
                          <p className="text-[11px] text-[#52525B]">
                            {group.subtitle}
                          </p>
                        </div>
                      </div>
                      <span className="caption shrink-0 font-mono tabular-nums text-[#52525B]">
                        {selectedInGroup}/{groupPublishedIds.length}
                      </span>
                    </div>

                    <div className="space-y-0.5 pl-2">
                      {group.docs.map((doc) =>
                        renderDocumentRow(doc, doc.projectId, false, false, true)
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden w-[320px] xl:w-[340px] shrink-0 border-r border-[#E4E6EB] bg-[#F6F7F9] lg:block">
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
          className="fixed inset-0 z-40 flex bg-[#18181B]/40 lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseMobile();
          }}
        >
          <aside className="h-full w-[88vw] max-w-[360px] border-r border-[#E4E6EB] bg-[#F6F7F9] shadow-[0_12px_32px_rgba(24, 24, 27,0.16)]">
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
            <div className="body-sm min-w-0 text-[#18181B]">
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
