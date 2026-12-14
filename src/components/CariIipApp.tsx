"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Loader2, X } from "lucide-react";
import { Navbar, type ActiveTab } from "@/components/layout/Navbar";
import { DynamicScopeSidebar } from "@/components/search/DynamicScopeSidebar";
import { SmartSearchView } from "@/components/search/SmartSearchView";
import { QdrantInspectorModal } from "@/components/search/QdrantInspectorModal";
import { ChatRagView } from "@/components/chat/ChatRagView";
import { KnowledgeBaseView } from "@/components/knowledge/KnowledgeBaseView";
import { DocumentEditorModal } from "@/components/knowledge/DocumentEditorModal";
import { NewFolderModal } from "@/components/knowledge/NewFolderModal";
import { NewProjectModal } from "@/components/knowledge/NewProjectModal";
import { DocumentViewerDrawer } from "@/components/knowledge/DocumentViewerDrawer";
import { ReviewerGuideDrawer } from "@/components/sandbox/ReviewerGuideDrawer";
import { SetupRequiredBanner } from "@/components/sandbox/SetupRequiredBanner";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import {
  DEFAULT_PERSONA_ID,
  DEMO_PERSONAS,
  DEMO_PERSONA_HEADER,
  getPersonaById,
} from "@/lib/personas";
import type {
  BootstrapResponse,
  ChatHistoryMessage,
  ChatMessageItem,
  ChatScopeOverride,
  DemoPersona,
  DocumentRecord,
  FolderRecord,
  OrgUnitRecord,
  ProjectRecord,
  QdrantQuerySpec,
  SearchResultItem,
} from "@/lib/types";

const PERSONA_STORAGE_KEY = "cari_iip_demo_persona_id";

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
  const [llmConfigured, setLlmConfigured] = useState(false);
  const [llmModel, setLlmModel] = useState<string | null>(null);
  const [llmMissingEnv, setLlmMissingEnv] = useState<string[]>([]);

  const [orgUnits, setOrgUnits] = useState<OrgUnitRecord[]>([]);
  const [personas, setPersonas] = useState<DemoPersona[]>(DEMO_PERSONAS);
  const [activePersonaId, setActivePersonaId] =
    useState<string>(DEFAULT_PERSONA_ID);
  const [personaInitialized, setPersonaInitialized] = useState(false);

  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [folders, setFolders] = useState<FolderRecord[]>([]);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [selectedDocIds, setSelectedDocIds] = useState<string[]>([]);

  const [activeTab, setActiveTab] = useState<ActiveTab>("search");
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

  // Chat RAG state
  const [chatMessages, setChatMessages] = useState<ChatMessageItem[]>([]);
  const [isChatStreaming, setIsChatStreaming] = useState(false);
  const chatAbortRef = useRef<AbortController | null>(null);

  // Modals & Drawers
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [inspectorItem, setInspectorItem] = useState<SearchResultItem | null>(
    null
  );
  const [inspectorOverride, setInspectorOverride] = useState<{
    queryText: string;
    querySpec: QdrantQuerySpec | null;
    latencyMs: number;
  } | null>(null);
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

  const activePersona = useMemo(
    () =>
      personas.find((p) => p.id === activePersonaId) ??
      getPersonaById(activePersonaId),
    [personas, activePersonaId]
  );

  const showToast = useCallback((type: "info" | "error", message: string) => {
    setToast({ type, message });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Restore saved demo persona from localStorage on mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PERSONA_STORAGE_KEY);
      if (saved) {
        setActivePersonaId(getPersonaById(saved).id);
      }
    } catch {
      // Ignore storage errors
    } finally {
      setPersonaInitialized(true);
    }
  }, []);

  const loadBootstrap = useCallback(
    async (personaOverride?: string): Promise<DocumentRecord[]> => {
      const targetPersonaId = personaOverride ?? activePersonaId;
      setLoading(true);
      setBootstrapError(null);
      try {
        const res = await fetch("/api/bootstrap", {
          cache: "no-store",
          headers: {
            [DEMO_PERSONA_HEADER]: targetPersonaId,
          },
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Gagal memuat data awal.");
        }

        const payload = data as BootstrapResponse;
        setConfigured(payload.configured);
        setMissingEnv(payload.missingEnv);
        setQdrantStatus(payload.qdrantStatus);
        setQdrantError(payload.qdrantError);
        setLlmConfigured(Boolean(payload.llmConfigured));
        setLlmModel(payload.llmModel ?? null);
        setLlmMissingEnv(payload.llmMissingEnv ?? []);
        setOrgUnits(payload.orgUnits ?? []);
        if (Array.isArray(payload.personas) && payload.personas.length > 0) {
          setPersonas(payload.personas);
        }
        setProjects(payload.projects);
        setFolders(payload.folders ?? []);
        setDocuments(payload.documents);
        setSelectedDocIds(
          payload.documents
            .filter((d) => d.status === "published")
            .map((d) => d.id)
        );
        return payload.documents;
      } catch (error) {
        setBootstrapError(
          error instanceof Error
            ? error.message
            : "Gagal terhubung ke server API."
        );
        return [];
      } finally {
        setLoading(false);
      }
    },
    [activePersonaId]
  );

  useEffect(() => {
    if (!personaInitialized) return;
    loadBootstrap(activePersonaId);
  }, [personaInitialized, activePersonaId, loadBootstrap]);

  const publishedDocs = useMemo(
    () => documents.filter((d) => d.status === "published"),
    [documents]
  );

  const handleChangePersona = useCallback(
    async (
      nextPersonaId: string,
      options?: { silentToast?: boolean }
    ): Promise<DocumentRecord[]> => {
      const target = getPersonaById(nextPersonaId);
      if (isChatStreaming) {
        chatAbortRef.current?.abort();
        chatAbortRef.current = null;
        setIsChatStreaming(false);
      }

      // Bersihkan state lama agar tidak ada kebocoran visual antar persona
      setResults([]);
      setHasSearched(false);
      setQuerySpec(null);
      setSearchError(null);
      setChatMessages([]);
      setViewerDocId(null);
      setViewerHighlightSection(null);
      setEditingDoc(null);
      setEditorOpen(false);
      setHighlightedKbDocId(null);

      try {
        window.localStorage.setItem(PERSONA_STORAGE_KEY, target.id);
      } catch {
        // Ignore storage errors
      }

      setActivePersonaId(target.id);
      const nextDocs = await loadBootstrap(target.id);

      if (!options?.silentToast) {
        showToast(
          "info",
          `Berpindah ke ${target.name} (${target.unitName}). Cakupan dokumen diperbarui.`
        );
      }
      return nextDocs;
    },
    [isChatStreaming, loadBootstrap, showToast]
  );

  const runSearch = useCallback(
    async (
      overrideQuery?: string,
      overrideDocIds?: string[],
      overridePersonaId?: string
    ) => {
      const q = (overrideQuery ?? query).trim();
      if (!q) return;

      const scopeIds = overrideDocIds ?? selectedDocIds;
      const personaHeader = overridePersonaId ?? activePersonaId;
      setIsSearching(true);
      setSearchError(null);
      setLastSearchedQuery(q);

      try {
        const res = await fetch("/api/search", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            [DEMO_PERSONA_HEADER]: personaHeader,
          },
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
    [query, selectedDocIds, activePersonaId]
  );

  const handleStopChatStreaming = useCallback(() => {
    chatAbortRef.current?.abort();
    chatAbortRef.current = null;
    setIsChatStreaming(false);
    setChatMessages((prev) =>
      prev.map((m) => (m.isStreaming ? { ...m, isStreaming: false } : m))
    );
  }, []);

  const handleClearChat = useCallback(() => {
    if (isChatStreaming) return;
    setChatMessages([]);
  }, [isChatStreaming]);

  const handleSendChatMessage = useCallback(
    async (text: string, scopeOverride?: ChatScopeOverride | null) => {
      const trimmed = text.trim();
      if (!trimmed || isChatStreaming) return;

      const activeOverride =
        scopeOverride && scopeOverride.docIds.length > 0 ? scopeOverride : null;
      const effectiveDocIds = activeOverride
        ? activeOverride.docIds
        : selectedDocIds;

      const historyPayload: ChatHistoryMessage[] = chatMessages
        .filter((m) => !m.error && m.content.trim().length > 0)
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content }));

      const nowIso = new Date().toISOString();
      const userId = `chat-user-${Date.now()}`;
      const assistantId = `chat-asst-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

      setChatMessages((prev) => [
        ...prev,
        {
          id: userId,
          role: "user",
          content: trimmed,
          createdAt: nowIso,
          scopeOverride: activeOverride,
        },
        {
          id: assistantId,
          role: "assistant",
          content: "",
          createdAt: nowIso,
          model: llmModel,
          isStreaming: true,
        },
      ]);

      const controller = new AbortController();
      chatAbortRef.current = controller;
      setIsChatStreaming(true);

      const updateAssistant = (
        updater: (prev: ChatMessageItem) => ChatMessageItem
      ) => {
        setChatMessages((prev) =>
          prev.map((m) => (m.id === assistantId ? updater(m) : m))
        );
      };

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            [DEMO_PERSONA_HEADER]: activePersonaId,
          },
          body: JSON.stringify({
            query: trimmed,
            selectedDocIds: effectiveDocIds,
            history: historyPayload,
            limit: 5,
            ...(activeOverride
              ? {
                  scopeOverrideLabels: activeOverride.mentions.map(
                    (m) => m.label
                  ),
                }
              : {}),
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || "Gagal menjalankan Chat RAG.");
        }

        if (!res.body) {
          throw new Error("Server tidak mengembalikan stream respons.");
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let sseBuffer = "";

        const processBlock = (rawBlock: string) => {
          const lines = rawBlock.split(/\r?\n/);
          let eventName = "message";
          const dataLines: string[] = [];

          for (const line of lines) {
            if (line.startsWith("event:")) {
              eventName = line.slice(6).trim();
            } else if (line.startsWith("data:")) {
              dataLines.push(line.slice(5).trim());
            }
          }

          if (dataLines.length === 0) return;
          const payloadText = dataLines.join("\n");
          let parsed: Record<string, unknown>;
          try {
            parsed = JSON.parse(payloadText) as Record<string, unknown>;
          } catch {
            return;
          }

          if (eventName === "meta") {
            updateAssistant((m) => ({
              ...m,
              sources: (parsed.sources as SearchResultItem[]) ?? [],
              querySpec: (parsed.querySpec as QdrantQuerySpec | null) ?? null,
              retrievalLatencyMs:
                typeof parsed.retrievalLatencyMs === "number"
                  ? parsed.retrievalLatencyMs
                  : undefined,
              model:
                typeof parsed.model === "string" || parsed.model === null
                  ? (parsed.model as string | null)
                  : m.model,
              emptyScope: Boolean(parsed.emptyScope),
            }));
          } else if (eventName === "delta") {
            const deltaText = typeof parsed.text === "string" ? parsed.text : "";
            if (deltaText) {
              updateAssistant((m) => ({
                ...m,
                content: m.content + deltaText,
              }));
            }
          } else if (eventName === "error") {
            const errMsg =
              typeof parsed.message === "string"
                ? parsed.message
                : "Terjadi kesalahan saat streaming LLM.";
            updateAssistant((m) => ({
              ...m,
              error: errMsg,
              isStreaming: false,
            }));
          } else if (eventName === "done") {
            updateAssistant((m) => ({
              ...m,
              isStreaming: false,
              totalLatencyMs:
                typeof parsed.totalLatencyMs === "number"
                  ? parsed.totalLatencyMs
                  : m.totalLatencyMs,
            }));
          }
        };

        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          sseBuffer += decoder.decode(value, { stream: true });
          const blocks = sseBuffer.split(/\r?\n\r?\n/);
          sseBuffer = blocks.pop() ?? "";
          for (const block of blocks) {
            if (block.trim()) processBlock(block);
          }
        }

        const trailing = decoder.decode();
        if (trailing) sseBuffer += trailing;
        if (sseBuffer.trim()) {
          processBlock(sseBuffer);
        }

        updateAssistant((m) => ({ ...m, isStreaming: false }));
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          updateAssistant((m) => ({ ...m, isStreaming: false }));
        } else {
          const message =
            error instanceof Error
              ? error.message
              : "Gagal terhubung ke endpoint Chat RAG.";
          updateAssistant((m) => ({
            ...m,
            error: message,
            isStreaming: false,
          }));
        }
      } finally {
        chatAbortRef.current = null;
        setIsChatStreaming(false);
      }
    },
    [chatMessages, isChatStreaming, llmModel, selectedDocIds, activePersonaId]
  );

  // Scope Handlers
  const handleToggleDoc = (docId: string) => {
    setSelectedDocIds((prev) =>
      prev.includes(docId)
        ? prev.filter((id) => id !== docId)
        : [...prev, docId]
    );
  };

  const handleToggleDocGroup = (groupPublishedIds: string[]) => {
    if (groupPublishedIds.length === 0) return;
    setSelectedDocIds((prev) => {
      const prevSet = new Set(prev);
      const allSelected = groupPublishedIds.every((id) => prevSet.has(id));
      if (allSelected) {
        return prev.filter((id) => !groupPublishedIds.includes(id));
      }
      const next = new Set(prev);
      for (const id of groupPublishedIds) next.add(id);
      return Array.from(next);
    });
  };

  const handleApplyPresetScope = (docIds: string[], label: string) => {
    setSelectedDocIds(docIds);
    showToast(
      "info",
      `Preset scope "${label}" diterapkan (${docIds.length} dokumen published aktif).`
    );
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
        headers: {
          "Content-Type": "application/json",
          [DEMO_PERSONA_HEADER]: activePersonaId,
        },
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
      const res = await fetch(`/api/documents/${docId}`, {
        method: "DELETE",
        headers: {
          [DEMO_PERSONA_HEADER]: activePersonaId,
        },
      });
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
      [...prev, createdFolder].sort((a, b) =>
        a.name.localeCompare(b.name, "id-ID")
      )
    );
    showToast("info", `Subfolder "${createdFolder.name}" berhasil dibuat.`);
  };

  const handleDeleteFolder = async (folder: FolderRecord) => {
    try {
      const res = await fetch(`/api/folders/${folder.id}`, {
        method: "DELETE",
        headers: {
          [DEMO_PERSONA_HEADER]: activePersonaId,
        },
      });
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
        headers: {
          "Content-Type": "application/json",
          [DEMO_PERSONA_HEADER]: activePersonaId,
        },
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
          : `Dokumen "${updatedDoc.title}" dipindahkan ke root space.`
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
      const res = await fetch("/api/sandbox/reset", {
        method: "POST",
        headers: {
          [DEMO_PERSONA_HEADER]: activePersonaId,
        },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal mereset sandbox.");
      }

      setOrgUnits(data.orgUnits ?? []);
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
      setChatMessages([]);
      setResetModalOpen(false);
      showToast(
        "info",
        `Sandbox direset ke data enterprise awal (${data.totalChunksIndexed} chunks aktif di Qdrant).`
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
    <div className="flex min-h-screen flex-col bg-[#FFFFFF] text-[#18181B]">
      <a href="#main-content" className="skip-link">
        Langsung ke konten utama
      </a>

      <Navbar
        activeTab={activeTab}
        onChangeTab={(tab) => {
          setActiveTab(tab);
          setHighlightedKbDocId(null);
        }}
        personas={personas}
        activePersona={activePersona}
        onChangePersona={(personaId) => {
          void handleChangePersona(personaId);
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
            <Loader2
              className="h-7 w-7 animate-spin text-[#0066AE]"
              aria-hidden="true"
            />
            <p className="body-sm text-[#52525B]">
              Menghubungkan ke Neon PostgreSQL &amp; Qdrant Cloud...
            </p>
          </div>
        ) : !configured ? (
          <SetupRequiredBanner
            missingEnv={missingEnv}
            qdrantStatus={qdrantStatus}
            qdrantError={qdrantError}
            onRetry={() => loadBootstrap(activePersonaId)}
          />
        ) : bootstrapError ? (
          <SetupRequiredBanner
            missingEnv={[]}
            qdrantStatus="error"
            qdrantError={bootstrapError}
            onRetry={() => loadBootstrap(activePersonaId)}
          />
        ) : activeTab === "search" || activeTab === "chat" ? (
          <div className="mx-auto flex max-w-[1440px]">
            <DynamicScopeSidebar
              orgUnits={orgUnits}
              activePersona={activePersona}
              projects={projects}
              folders={folders}
              documents={documents}
              selectedDocIds={selectedDocIds}
              onToggleDoc={handleToggleDoc}
              onToggleDocGroup={handleToggleDocGroup}
              onApplyPresetScope={handleApplyPresetScope}
              onSelectAll={handleSelectAllScope}
              onClearAll={handleClearScope}
              onCreateFolder={(projectId, parentId) =>
                setNewFolderModal({ open: true, projectId, parentId })
              }
              onDeleteFolder={handleDeleteFolder}
              onMoveDocument={handleMoveDocument}
              mobileOpen={mobileScopeOpen}
              onCloseMobile={() => setMobileScopeOpen(false)}
            />

            <div className="min-w-0 flex-1">
              {qdrantStatus === "error" && qdrantError && (
                <div className="mx-auto max-w-4xl px-4 pt-6 md:px-8">
                  <div className="rounded-[8px] border border-[#D04437]/40 bg-[#FEF2F1] p-3 text-[13px] text-[#18181B]">
                    <span className="font-medium text-[#B42318]">
                      Peringatan Qdrant:{" "}
                    </span>
                    {qdrantError}
                  </div>
                </div>
              )}

              {activeTab === "search" ? (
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
                  activePersona={activePersona}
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
                    setInspectorOverride(null);
                    setInspectorItem(item);
                    setInspectorOpen(true);
                  }}
                />
              ) : (
                <ChatRagView
                  messages={chatMessages}
                  isStreaming={isChatStreaming}
                  onSendMessage={handleSendChatMessage}
                  onStopStreaming={handleStopChatStreaming}
                  onClearChat={handleClearChat}
                  llmConfigured={llmConfigured}
                  llmModel={llmModel}
                  llmMissingEnv={llmMissingEnv}
                  activeScopeCount={activeScopeCount}
                  totalPublishedCount={publishedDocs.length}
                  projectCount={projects.length}
                  draftCount={draftCount}
                  activePersona={activePersona}
                  orgUnits={orgUnits}
                  projects={projects}
                  folders={folders}
                  documents={documents}
                  onOpenMobileScope={() => setMobileScopeOpen(true)}
                  onSelectAllScope={handleSelectAllScope}
                  onGoToSearch={() => setActiveTab("search")}
                  onOpenDocument={(docId, sectionTitle) => {
                    setViewerDocId(docId);
                    setViewerHighlightSection(sectionTitle);
                  }}
                  onInspectQuery={(qText, spec, rLatency) => {
                    setInspectorItem(null);
                    setInspectorOverride({
                      queryText: qText,
                      querySpec: spec,
                      latencyMs: rLatency,
                    });
                    setInspectorOpen(true);
                  }}
                />
              )}
            </div>
          </div>
        ) : (
          <KnowledgeBaseView
            orgUnits={orgUnits}
            activePersona={activePersona}
            projects={projects}
            folders={folders}
            documents={documents}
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
      <footer className="border-t border-[#E4E6EB] bg-[#F6F7F9] px-4 py-3.5 md:px-6">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 text-[12px] text-[#52525B]">
          <span>
            <strong className="font-semibold text-[#18181B]">CARI by IIP</strong> ·
            Context Aware Retrieval Intelligence
          </span>
          <span>
            Public Sandbox · 100% Data Dummy (PT Contoh Enterprise Digital)
          </span>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <QdrantInspectorModal
        open={inspectorOpen}
        onClose={() => {
          setInspectorOpen(false);
          setInspectorOverride(null);
        }}
        activePersona={activePersona}
        queryText={inspectorOverride?.queryText ?? lastSearchedQuery}
        latencyMs={inspectorOverride?.latencyMs ?? latencyMs}
        querySpec={inspectorOverride ? inspectorOverride.querySpec : querySpec}
        focusedItem={inspectorItem}
      />

      <DocumentViewerDrawer
        document={viewerDoc}
        project={viewerProject}
        orgUnits={orgUnits}
        highlightSection={viewerHighlightSection}
        onClose={() => {
          setViewerDocId(null);
          setViewerHighlightSection(null);
        }}
      />

      <DocumentEditorModal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        orgUnits={orgUnits}
        activePersona={activePersona}
        projects={projects}
        folders={folders}
        editingDoc={editingDoc}
        presetMode={editorPreset}
        onSaved={handleDocumentSaved}
      />

      <NewFolderModal
        open={newFolderModal.open}
        onClose={() => setNewFolderModal((prev) => ({ ...prev, open: false }))}
        orgUnits={orgUnits}
        activePersona={activePersona}
        projects={projects}
        folders={folders}
        defaultProjectId={newFolderModal.projectId}
        defaultParentId={newFolderModal.parentId}
        onCreated={handleFolderCreated}
      />

      <NewProjectModal
        open={newProjectOpen}
        onClose={() => setNewProjectOpen(false)}
        orgUnits={orgUnits}
        activePersona={activePersona}
        onCreated={(project) => {
          setProjects((prev) => [...prev, project]);
          showToast("info", `Space "${project.name}" berhasil dibuat.`);
        }}
      />

      <ReviewerGuideDrawer
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        onRunScenario1={async (q) => {
          const nextDocs = await handleChangePersona("super-admin", {
            silentToast: true,
          });
          const allIds = nextDocs
            .filter((d) => d.status === "published")
            .map((d) => d.id);
          setActiveTab("search");
          setQuery(q);
          setGuideOpen(false);
          await runSearch(q, allIds, "super-admin");
        }}
        onRunScenario2Isolate={async () => {
          const nextDocs = await handleChangePersona("admin-iip", {
            silentToast: true,
          });
          const filteredScope = nextDocs
            .filter(
              (d) => d.status === "published" && d.projectId !== "proj-dadu"
            )
            .map((d) => d.id);
          setSelectedDocIds(filteredScope);
          setActiveTab("search");
          const q = "IP server database DADU";
          setQuery(q);
          setGuideOpen(false);
          await runSearch(q, filteredScope, "admin-iip");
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
        onRunScenario3Search={async () => {
          const nextDocs = await handleChangePersona("admin-iip", {
            silentToast: true,
          });
          const allIds = nextDocs
            .filter((d) => d.status === "published")
            .map((d) => d.id);
          setActiveTab("search");
          const q = "mode offline PWA AHLI v2";
          setQuery(q);
          setGuideOpen(false);
          await runSearch(q, allIds, "admin-iip");
        }}
        onRunScenario3GoToDraft={async () => {
          await handleChangePersona("admin-iip", { silentToast: true });
          setActiveTab("knowledge");
          setHighlightedKbDocId("doc-ahli-v2-draft");
          setGuideOpen(false);
          showToast(
            "info",
            "Mode Admin Tim IIP aktif. Klik tombol Publish pada dokumen DRAFT: Rencana Mode Offline PWA & AI Summarizer AHLI v2 lalu cari ulang."
          );
        }}
        onRunScenario4Postman={async () => {
          await handleChangePersona("admin-iip", { silentToast: true });
          setActiveTab("knowledge");
          setEditingDoc(null);
          setEditorPreset("postman");
          setEditorOpen(true);
          setGuideOpen(false);
        }}
        onRunScenario4Secret={async () => {
          await handleChangePersona("admin-iip", { silentToast: true });
          setActiveTab("knowledge");
          setEditingDoc(null);
          setEditorPreset("secret_demo");
          setEditorOpen(true);
          setGuideOpen(false);
        }}
        onRunScenario5PersonaSearch={async (personaId, q) => {
          const nextDocs = await handleChangePersona(personaId);
          const allIds = nextDocs
            .filter((d) => d.status === "published")
            .map((d) => d.id);
          setActiveTab("search");
          setQuery(q);
          setGuideOpen(false);
          await runSearch(q, allIds, personaId);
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
          <div className="flex items-start gap-3 rounded-[8px] border border-[#E4E6EB] bg-[#F6F7F9] p-3">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-[#0066AE]"
              aria-hidden="true"
            />
            <p className="body-sm text-[#18181B]">
              Aksi ini akan mengembalikan isi Neon PostgreSQL dan Qdrant
              collection <code>cari_iip_chunks</code> ke struktur organisasi 6
              level (PT Contoh Enterprise Digital), 9 space/project, dan 23
              dokumen dummy awal. Dibatasi maksimal 1 kali setiap 2 menit.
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
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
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
          className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-[420px] rounded-[8px] border border-[#CFD4DC] bg-[#FFFFFF] px-4 py-3 shadow-[0_12px_32px_rgba(24, 24, 27,0.14)]"
        >
          <div className="flex items-start gap-2.5">
            {toast.type === "error" ? (
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#B42318]"
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#0066AE]"
                aria-hidden="true"
              />
            )}
            <p className="body-sm flex-1 min-w-0 break-words text-[#18181B]">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Tutup notifikasi"
              className="flex h-9 w-9 shrink-0 -mr-1.5 -mt-1 items-center justify-center rounded-[6px] text-[#52525B] hover:bg-[#F6F7F9] hover:text-[#18181B] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
