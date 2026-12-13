"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Loader2, X } from "lucide-react";
import { Navbar, type ActiveTab } from "@/components/layout/Navbar";
import { DynamicScopeSidebar } from "@/components/search/DynamicScopeSidebar";
import { SmartSearchView } from "@/components/search/SmartSearchView";
import { QdrantInspectorModal } from "@/components/search/QdrantInspectorModal";
import { KnowledgeBaseView } from "@/components/knowledge/KnowledgeBaseView";
import { DocumentEditorModal } from "@/components/knowledge/DocumentEditorModal";
import { NewFolderModal } from "@/components/knowledge/NewFolderModal";
import { NewProjectModal } from "@/components/knowledge/NewProjectModal";
import { DocumentViewerDrawer } from "@/components/knowledge/DocumentViewerDrawer";
import { ReviewerGuideDrawer } from "@/components/sandbox/ReviewerGuideDrawer";
import { SetupRequiredBanner } from "@/components/sandbox/SetupRequiredBanner";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type {
  BootstrapResponse,
  DocumentRecord,
  FolderRecord,
  ProjectRecord,
  QdrantQuerySpec,
  SearchResultItem,
  UserRole,
} from "@/lib/types";

interface ToastState {
  type: "info" | "error";
  message: string;
}

export function CariIipApp() {
  const [loading, setLoading] = useState(true);
  const [bootstrapError, setBootstrapError] = useState<string | null>(null);
  const [configured, setConfigured] = useState(true);
  const [missingEnv, setMissingEnv] = useState<string[]>([]);
  const [qdrantStatus, setQdrantStatus] = useState<
    "ready" | "unconfigured" | "error"
  >("ready");
  const [qdrantError, setQdrantError] = useState<string | undefined>(undefined);

  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [folders, setFolders] = useState<FolderRecord[]>([]);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);

  const [activeTab, setActiveTab] = useState<ActiveTab>("search");
  const [role, setRole] = useState<UserRole>("admin");
  const [mobileScopeOpen, setMobileScopeOpen] = useState(false);

  // Search state
  const [query, setQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [latencyMs, setLatencyMs] = useState(0);
  const [querySpec, setQuerySpec] = useState<QdrantQuerySpec | null>(null);
  const [emptyScope, setEmptyScope] = useState(false);
  const [lastSearchedQuery, setLastSearchedQuery] = useState("");

  // Modals & Drawers
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [inspectorItem, setInspectorItem] = useState<SearchResultItem | null>(
    null
  );
  const [viewerDocId, setViewerDocId] = useState<string | null>(null);
  const [viewerHighlightSection, setViewerHighlightSection] = useState<
    string | null
  >(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<DocumentRecord | null>(null);
  const [editorPreset, setEditorPreset] = useState<
    "postman" | "secret_demo" | null
  >(null);
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [newFolderModal, setNewFolderModal] = useState<{
    open: boolean;
    projectId: string;
    parentId: string | null;
  }>({ open: false, projectId: "", parentId: null });
  const [guideOpen, setGuideOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [highlightedKbDocId, setHighlightedKbDocId] = useState<string | null>(
    null
  );
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((type: "info" | "error", message: string) => {
    setToast({ type, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadBootstrap = useCallback(async () => {
    setLoading(true);
    setBootstrapError(null);
    try {
      const res = await fetch("/api/bootstrap", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal memuat data awal.");
      }

      const payload = data as BootstrapResponse;
      setConfigured(payload.configured);
      setMissingEnv(payload.missingEnv);
      setQdrantStatus(payload.qdrantStatus);
      setQdrantError(payload.qdrantError);
      setProjects(payload.projects);
      setFolders(payload.folders ?? []);
      setDocuments(payload.documents);
      setSelectedDocIds(
        payload.documents
          .filter((d) => d.status === "published")
          .map((d) => d.id)
      );
    } catch (error) {
      setBootstrapError(
        error instanceof Error
          ? error.message
          : "Gagal terhubung ke server API."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  const publishedDocs = useMemo(
    () => documents.filter((d) => d.status === "published"),
    [documents]
  );

  const runSearch = useCallback(
    async (overrideQuery?: string, overrideDocIds?: string[]) => {
      const q = (overrideQuery ?? query).trim();
      if (!q) return;

      const scopeIds = overrideDocIds ?? selectedDocIds;
      setIsSearching(true);
      setSearchError(null);
      setLastSearchedQuery(q);

      try {
        const res = await fetch("/api/search", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: q,
            selectedDocIds: scopeIds,
            limit: 5,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Gagal menjalankan pencarian.");
        }

        setResults(data.results ?? []);
        setLatencyMs(data.latencyMs ?? 0);
        setQuerySpec(data.querySpec ?? null);
        setEmptyScope(Boolean(data.emptyScope));
        setHasSearched(true);
      } catch (error) {
        setSearchError(
          error instanceof Error
            ? error.message
            : "Terjadi kesalahan saat mencari."
        );
        setHasSearched(true);
      } finally {
        setIsSearching(false);
      }
    },
    [query, selectedDocIds]
  );

  // Scope Handlers
  const handleToggleDoc = (docId: string) => {
    setSelectedDocIds((prev) =>
      prev.includes(docId)
        ? prev.filter((id) => id !== docId)
        : [...prev, docId]
    );
  };

  const handleToggleProject = (
    _projectId: string,
    projectPublishedIds: string[]
  ) => {
    if (projectPublishedIds.length === 0) return;
    setSelectedDocIds((prev) => {
      const prevSet = new Set(prev);
      const allSelected = projectPublishedIds.every((id) => prevSet.has(id));
      if (allSelected) {
        return prev.filter((id) => !projectPublishedIds.includes(id));
      }
      const next = new Set(prev);
      for (const id of projectPublishedIds) next.add(id);
      return Array.from(next);
    });
  };

  const handleSelectAllScope = () => {
    setSelectedDocIds(publishedDocs.map((d) => d.id));
  };

  const handleClearScope = () => {
    setSelectedDocIds([]);
  };

  // Document CRUD & Governance Handlers
  const handleDocumentSaved = (
    savedDoc: DocumentRecord,
    syncLatencyMs?: number
  ) => {
    setDocuments((prev) => {
      const exists = prev.some((d) => d.id === savedDoc.id);
      if (exists) {
        return prev.map((d) => (d.id === savedDoc.id ? savedDoc : d));
      }
      return [savedDoc, ...prev];
    });

    setSelectedDocIds((prev) => {
      if (savedDoc.status === "published") {
        return prev.includes(savedDoc.id) ? prev : [...prev, savedDoc.id];
      }
      return prev.filter((id) => id !== savedDoc.id);
    });

    if (savedDoc.status === "published") {
      showToast(
        "info",
        `Dokumen "${savedDoc.title}" dipublikasikan & di-index ke Qdrant (${savedDoc.chunkCount} chunks${
          syncLatencyMs ? `, ${syncLatencyMs} ms` : ""
        }).`
      );
    } else {
      showToast(
        "info",
        `Dokumen "${savedDoc.title}" disimpan sebagai Draft di PostgreSQL (terisolasi dari Qdrant).`
      );
    }
  };

  const handleToggleStatus = async (doc: DocumentRecord) => {
    const nextStatus = doc.status === "published" ? "draft" : "published";
    try {
      const res = await fetch(`/api/documents/${doc.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal mengubah status dokumen.");
      }
      handleDocumentSaved(data.document, data.syncLatencyMs);
    } catch (error) {
      showToast(
        "error",
        error instanceof Error
          ? error.message
          : "Gagal sinkronisasi status dokumen."
      );
    }
  };

  const handleDeleteDocument = async (docId: string) => {
    try {
      const res = await fetch(`/api/documents/${docId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menghapus dokumen.");
      }

      setDocuments((prev) => prev.filter((d) => d.id !== docId));
      setSelectedDocIds((prev) => prev.filter((id) => id !== docId));
      showToast("info", "Dokumen & point Qdrant terkait berhasil dihapus.");
    } catch (error) {
      showToast(
        "error",
        error instanceof Error ? error.message : "Gagal menghapus dokumen."
      );
    }
  };

  const handleFolderCreated = (createdFolder: FolderRecord) => {
    setFolders((prev) =>
      [...prev, createdFolder].sort((a, b) => a.name.localeCompare(b.name, "id-ID"))
    );
    showToast("info", `Subfolder "${createdFolder.name}" berhasil dibuat.`);
  };

  const handleDeleteFolder = async (folder: FolderRecord) => {
    try {
      const res = await fetch(`/api/folders/${folder.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menghapus subfolder.");
      }

      const movedToParentId: string | null = data.movedToParentId ?? null;
      setFolders((prev) =>
        prev
          .filter((f) => f.id !== folder.id)
          .map((f) =>
            f.parentId === folder.id ? { ...f, parentId: movedToParentId } : f
          )
      );
      setDocuments((prev) =>
        prev.map((d) =>
          d.folderId === folder.id ? { ...d, folderId: movedToParentId } : d
        )
      );
      showToast(
        "info",
        `Subfolder "${folder.name}" dihapus. Dokumen di dalamnya dipindahkan ke tingkat induk.`
      );
    } catch (error) {
      showToast(
        "error",
        error instanceof Error ? error.message : "Gagal menghapus subfolder."
      );
    }
  };

  const handleMoveDocument = async (docId: string, folderId: string | null) => {
    try {
      const res = await fetch(`/api/documents/${docId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folderId }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal memindahkan dokumen.");
      }
      const updatedDoc = data.document as DocumentRecord;
      setDocuments((prev) =>
        prev.map((d) => (d.id === updatedDoc.id ? updatedDoc : d))
      );
      const targetFolder = folderId
        ? folders.find((f) => f.id === folderId)?.name
        : null;
      showToast(
        "info",
        targetFolder
          ? `Dokumen "${updatedDoc.title}" dipindahkan ke subfolder "${targetFolder}".`
          : `Dokumen "${updatedDoc.title}" dipindahkan ke root project.`
      );
    } catch (error) {
      showToast(
        "error",
        error instanceof Error ? error.message : "Gagal memindahkan dokumen."
      );
    }
  };

  const handleResetSandbox = async () => {
    setIsResetting(true);
    try {
      const res = await fetch("/api/sandbox/reset", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal mereset sandbox.");
      }

      setProjects(data.projects);
      setFolders(data.folders ?? []);
      setDocuments(data.documents);
      setSelectedDocIds(
        (data.documents as DocumentRecord[])
          .filter((d) => d.status === "published")
          .map((d) => d.id)
      );
      setResults([]);
      setHasSearched(false);
      setQuery("");
      setResetModalOpen(false);
      showToast(
        "info",
        `Sandbox direset ke data awal (${data.totalChunksIndexed} chunks aktif di Qdrant).`
      );
    } catch (error) {
      showToast(
        "error",
        error instanceof Error ? error.message : "Gagal mereset data."
      );
    } finally {
      setIsResetting(false);
    }
  };

  // Document Viewer resolution
  const viewerDoc = useMemo(
    () => documents.find((d) => d.id === viewerDocId) ?? null,
    [documents, viewerDocId]
  );
  const viewerProject = useMemo(
    () =>
      viewerDoc
        ? projects.find((p) => p.id === viewerDoc.projectId) ?? null
        : null,
    [projects, viewerDoc]
  );

  // Active scope count (only published docs currently selected)
  const activeScopeCount = useMemo(() => {
    const selectedSet = new Set(selectedDocIds);
    return publishedDocs.filter((d) => selectedSet.has(d.id)).length;
  }, [publishedDocs, selectedDocIds]);

  const totalPublishedChunks = useMemo(
    () => publishedDocs.reduce((sum, d) => sum + d.chunkCount, 0),
    [publishedDocs]
  );

  const draftCount = useMemo(
    () => documents.filter((d) => d.status === "draft").length,
    [documents]
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#FFFFFF] text-[#292A2E]">
      <a href="#main-content" className="skip-link">
        Langsung ke konten utama
      </a>

      <Navbar
        activeTab={activeTab}
        onChangeTab={(tab) => {
          setActiveTab(tab);
          setHighlightedKbDocId(null);
        }}
        role={role}
        onChangeRole={(nextRole) => {
          setRole(nextRole);
          showToast(
            "info",
            nextRole === "admin"
              ? "Berpindah ke mode Admin / Contributor."
              : "Berpindah ke mode Member / Viewer (Read-Only, Draft tersembunyi)."
          );
        }}
        onOpenGuide={() => setGuideOpen(true)}
        onRequestReset={() => setResetModalOpen(true)}
        isResetting={isResetting}
        configured={configured}
      />

      {/* Main Content */}
      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        {loading ? (
          <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
            <Loader2 className="h-7 w-7 animate-spin text-[#1868DB]" aria-hidden="true" />
            <p className="body-sm text-[#575962]">
              Menghubungkan ke Neon PostgreSQL &amp; Qdrant Cloud...
            </p>
          </div>
        ) : !configured ? (
          <SetupRequiredBanner
            missingEnv={missingEnv}
            qdrantStatus={qdrantStatus}
            qdrantError={qdrantError}
            onRetry={loadBootstrap}
          />
        ) : bootstrapError ? (
          <SetupRequiredBanner
            missingEnv={[]}
            qdrantStatus="error"
            qdrantError={bootstrapError}
            onRetry={loadBootstrap}
          />
        ) : activeTab === "search" ? (
          <div className="mx-auto flex max-w-[1440px]">
            <DynamicScopeSidebar
              projects={projects}
              folders={folders}
              documents={documents}
              selectedDocIds={selectedDocIds}
              onToggleDoc={handleToggleDoc}
              onToggleProject={handleToggleProject}
              onSelectAll={handleSelectAllScope}
              onClearAll={handleClearScope}
              onCreateFolder={(projectId, parentId) =>
                setNewFolderModal({ open: true, projectId, parentId })
              }
              onDeleteFolder={handleDeleteFolder}
              onMoveDocument={handleMoveDocument}
              role={role}
              mobileOpen={mobileScopeOpen}
              onCloseMobile={() => setMobileScopeOpen(false)}
            />

            <div className="min-w-0 flex-1">
              {qdrantStatus === "error" && qdrantError && (
                <div className="mx-auto max-w-4xl px-4 pt-6 md:px-8">
                  <div className="rounded-[8px] border border-[#D04437]/40 bg-[#FEF2F1] p-3 text-[13px] text-[#292A2E]">
                    <span className="font-medium text-[#B42318]">
                      Peringatan Qdrant:{" "}
                    </span>
                    {qdrantError}
                  </div>
                </div>
              )}

              <SmartSearchView
                query={query}
                onChangeQuery={setQuery}
                onSubmitSearch={(override) => runSearch(override)}
                isSearching={isSearching}
                hasSearched={hasSearched}
                searchError={searchError}
                results={results}
                latencyMs={latencyMs}
                querySpec={querySpec}
                emptyScope={emptyScope}
                activeScopeCount={activeScopeCount}
                totalPublishedCount={publishedDocs.length}
                totalPublishedChunks={totalPublishedChunks}
                projectCount={projects.length}
                draftCount={draftCount}
                role={role}
                onOpenMobileScope={() => setMobileScopeOpen(true)}
                onSelectAllScope={handleSelectAllScope}
                onGoToKnowledgeBase={() => {
                  setActiveTab("knowledge");
                  setHighlightedKbDocId(null);
                }}
                onOpenDocument={(docId, sectionTitle) => {
                  setViewerDocId(docId);
                  setViewerHighlightSection(sectionTitle);
                }}
                onInspectQuery={(item) => {
                  setInspectorItem(item);
                  setInspectorOpen(true);
                }}
              />
            </div>
          </div>
        ) : (
          <KnowledgeBaseView
            projects={projects}
            folders={folders}
            documents={documents}
            role={role}
            highlightedDocId={highlightedKbDocId}
            onCreateDocument={() => {
              setEditingDoc(null);
              setEditorPreset(null);
              setEditorOpen(true);
            }}
            onCreateProject={() => setNewProjectOpen(true)}
            onEditDocument={(doc) => {
              setEditingDoc(doc);
              setEditorPreset(null);
              setEditorOpen(true);
            }}
            onOpenDocument={(docId) => {
              setViewerDocId(docId);
              setViewerHighlightSection(null);
            }}
            onToggleStatus={handleToggleStatus}
            onDeleteDocument={handleDeleteDocument}
          />
        )}
      </main>

      {/* Public Sandbox Footer Disclaimer */}
      <footer className="border-t border-[#E5E7EB] bg-[#F7F8FA] px-4 py-3.5 md:px-6">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 text-[12px] text-[#575962]">
          <span>
            <strong className="font-semibold text-[#292A2E]">CARI·IIP</strong> · Context-Aware Retrieval Intelligence (Fase 1 Demo, Tanpa LLM)
          </span>
          <span>
            Public Sandbox · 100% Data Dummy (dilarang mengunggah data asli perusahaan)
          </span>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <QdrantInspectorModal
        open={inspectorOpen}
        onClose={() => setInspectorOpen(false)}
        queryText={lastSearchedQuery}
        latencyMs={latencyMs}
        querySpec={querySpec}
        focusedItem={inspectorItem}
      />

      <DocumentViewerDrawer
        document={viewerDoc}
        project={viewerProject}
        highlightSection={viewerHighlightSection}
        onClose={() => {
          setViewerDocId(null);
          setViewerHighlightSection(null);
        }}
      />

      <DocumentEditorModal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        projects={projects}
        folders={folders}
        editingDoc={editingDoc}
        presetMode={editorPreset}
        onSaved={handleDocumentSaved}
      />

      <NewFolderModal
        open={newFolderModal.open}
        onClose={() => setNewFolderModal((prev) => ({ ...prev, open: false }))}
        projects={projects}
        folders={folders}
        defaultProjectId={newFolderModal.projectId}
        defaultParentId={newFolderModal.parentId}
        onCreated={handleFolderCreated}
      />

      <NewProjectModal
        open={newProjectOpen}
        onClose={() => setNewProjectOpen(false)}
        onCreated={(project) => {
          setProjects((prev) => [...prev, project]);
          showToast("info", `Project "${project.name}" berhasil dibuat.`);
        }}
      />

      <ReviewerGuideDrawer
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        onRunScenario1={(q) => {
          setActiveTab("search");
          setQuery(q);
          setGuideOpen(false);
          runSearch(q);
        }}
        onRunScenario2Isolate={() => {
          const filteredScope = publishedDocs
            .filter((d) => d.projectId !== "proj-dadu")
            .map((d) => d.id);
          setSelectedDocIds(filteredScope);
          setActiveTab("search");
          const q = "IP server database DADU";
          setQuery(q);
          setGuideOpen(false);
          runSearch(q, filteredScope);
          showToast(
            "info",
            "Filter DADU dimatikan, menjalankan pencarian pada scope terisolasi."
          );
        }}
        onRestoreAllScope={() => {
          const allIds = publishedDocs.map((d) => d.id);
          setSelectedDocIds(allIds);
          showToast("info", "Seluruh dokumen Published kembali dicentang.");
        }}
        onRunScenario3Search={() => {
          setActiveTab("search");
          const q = "mode offline PWA AHLI v2";
          setQuery(q);
          setGuideOpen(false);
          runSearch(q);
        }}
        onRunScenario3GoToDraft={() => {
          setRole("admin");
          setActiveTab("knowledge");
          setHighlightedKbDocId("doc-ahli-v2-draft");
          setGuideOpen(false);
          showToast(
            "info",
            "Klik tombol Publish pada dokumen DRAFT: Rencana Mode Offline PWA & AI Summarizer AHLI v2 lalu cari ulang."
          );
        }}
        onRunScenario4Postman={() => {
          setRole("admin");
          setActiveTab("knowledge");
          setEditingDoc(null);
          setEditorPreset("postman");
          setEditorOpen(true);
          setGuideOpen(false);
        }}
        onRunScenario4Secret={() => {
          setRole("admin");
          setActiveTab("knowledge");
          setEditingDoc(null);
          setEditorPreset("secret_demo");
          setEditorOpen(true);
          setGuideOpen(false);
        }}
      />

      {/* Reset Sandbox Confirmation Modal */}
      <Modal
        open={resetModalOpen}
        onClose={() => !isResetting && setResetModalOpen(false)}
        title="Reset Data Sandbox ke Awal"
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-[8px] border border-[#E5E7EB] bg-[#F7F8FA] p-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#1868DB]" aria-hidden="true" />
            <p className="body-sm text-[#292A2E]">
              Aksi ini akan mengembalikan isi Neon PostgreSQL dan Qdrant collection{" "}
              <code>cari_iip_chunks</code> ke 4 project aplikasi (AHLI, DADU, PortalKu, ForumKu) dan 14 dokumen dummy awal.
              Dibatasi maksimal 1 kali setiap 2 menit.
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="tertiary"
              onClick={() => setResetModalOpen(false)}
              disabled={isResetting}
            >
              Batal
            </Button>
            <Button
              variant="primary"
              onClick={handleResetSandbox}
              disabled={isResetting}
            >
              {isResetting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Mereset...</span>
                </>
              ) : (
                <span>Ya, Reset Sekarang</span>
              )}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-[420px] rounded-[8px] border border-[#D1D5DB] bg-[#FFFFFF] px-4 py-3 shadow-[0_12px_32px_rgba(41,42,46,0.14)]"
        >
          <div className="flex items-start gap-2.5">
            {toast.type === "error" ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B42318]" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1868DB]" aria-hidden="true" />
            )}
            <p className="body-sm flex-1 min-w-0 break-words text-[#292A2E]">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Tutup notifikasi"
              className="flex h-9 w-9 shrink-0 -mr-1.5 -mt-1 items-center justify-center rounded-full text-[#575962] hover:bg-[#F7F8FA] hover:text-[#292A2E] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
