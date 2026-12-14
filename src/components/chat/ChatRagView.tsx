"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  AtSign,
  Building2,
  Check,
  Code2,
  Copy,
  ExternalLink,
  FileCode,
  FileText,
  Filter,
  Folder,
  FolderOpen,
  Loader2,
  MessageSquarePlus,
  Search,
  Send,
  Settings2,
  Square,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import {
  applyScopeMentionSelection,
  buildScopeMentionTargets,
  detectActiveAtMention,
  filterScopeMentionTargets,
  resolveChatScopeOverride,
} from "@/lib/scope-mentions";
import type {
  ChatMessageItem,
  ChatScopeOverride,
  DemoPersona,
  DocumentFormat,
  DocumentRecord,
  FolderRecord,
  OrgUnitRecord,
  ProjectRecord,
  QdrantQuerySpec,
  ScopeMentionKind,
  ScopeMentionTarget,
} from "@/lib/types";

interface ChatRagViewProps {
  messages: ChatMessageItem[];
  isStreaming: boolean;
  onSendMessage: (
    text: string,
    scopeOverride?: ChatScopeOverride | null
  ) => void;
  onStopStreaming: () => void;
  onClearChat: () => void;
  llmConfigured: boolean;
  llmModel: string | null;
  llmMissingEnv: string[];
  activeScopeCount: number;
  totalPublishedCount: number;
  projectCount: number;
  draftCount: number;
  activePersona: DemoPersona;
  orgUnits: OrgUnitRecord[];
  projects: ProjectRecord[];
  folders: FolderRecord[];
  documents: DocumentRecord[];
  onOpenMobileScope: () => void;
  onSelectAllScope: () => void;
  onGoToSearch: () => void;
  onOpenDocument: (docId: string, sectionTitle: string) => void;
  onInspectQuery: (
    queryText: string,
    querySpec: QdrantQuerySpec | null,
    latencyMs: number
  ) => void;
}

const MENTION_GROUP_LABELS: Record<ScopeMentionKind, string> = {
  project: "Project / Space",
  org_unit: "Unit Organisasi",
  folder: "Folder",
  document: "Dokumen",
};

const MENTION_GROUP_ORDER: ScopeMentionKind[] = [
  "project",
  "org_unit",
  "folder",
  "document",
];

function ScopeKindIcon({
  kind,
  docFormat,
  className = "h-3.5 w-3.5 shrink-0",
}: {
  kind: ScopeMentionKind;
  docFormat?: DocumentFormat;
  className?: string;
}) {
  if (kind === "project") {
    return <Folder className={`${className} text-[#0066AE]`} aria-hidden="true" />;
  }
  if (kind === "org_unit") {
    return (
      <Building2 className={`${className} text-[#00528C]`} aria-hidden="true" />
    );
  }
  if (kind === "folder") {
    return (
      <FolderOpen className={`${className} text-[#52525B]`} aria-hidden="true" />
    );
  }
  if (docFormat === "postman") {
    return (
      <FileCode className={`${className} text-[#0066AE]`} aria-hidden="true" />
    );
  }
  return <FileText className={`${className} text-[#52525B]`} aria-hidden="true" />;
}

const STARTER_PROMPTS = [
  {
    prompt: "Kapan jadwal freeze changes akhir tahun 2026 dan bagaimana prosedur emergency change?",
    note: "Sintesis kebijakan Bureau SAQ (Share Level: Group Teknologi)",
  },
  {
    prompt: "Berapa kuota cuti tahunan dan bagaimana aturan hybrid work WFO/WFA?",
    note: "Ringkasan aturan kerja Tim HCM (Share Level: Company)",
  },
  {
    prompt: "Apa status sign-off UAT AHLI v1.8 dan daftar defect yang masih terbuka?",
    note: "Laporan hasil testing Bureau UAT (Targeted ke Tim IIP)",
  },
  {
    prompt: "Bandingkan IP server Prod dan database Prod antara AHLI dan PortalKu",
    note: "Sintesis lintas dokumen inventaris server & DB Tim IIP",
  },
];

export function ChatRagView({
  messages,
  isStreaming,
  onSendMessage,
  onStopStreaming,
  onClearChat,
  llmConfigured,
  llmModel,
  llmMissingEnv,
  activeScopeCount,
  totalPublishedCount,
  projectCount,
  draftCount,
  activePersona,
  orgUnits,
  projects,
  folders,
  documents,
  onOpenMobileScope,
  onSelectAllScope,
  onGoToSearch,
  onOpenDocument,
  onInspectQuery,
}: ChatRagViewProps) {
  const [input, setInput] = useState("");
  const [caretPos, setCaretPos] = useState(0);
  const [mentionState, setMentionState] = useState<{
    personaId: string;
    keys: string[];
  }>({ personaId: activePersona.id, keys: [] });
  const [dismissedAtStart, setDismissedAtStart] = useState<number | null>(null);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const composerRef = useRef<HTMLFormElement | null>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const prevMessageCountRef = useRef(messages.length);
  const stickToBottomRef = useRef(true);

  const mentionTargets = useMemo(
    () =>
      buildScopeMentionTargets({
        orgUnits,
        projects,
        folders,
        documents,
      }),
    [orgUnits, projects, folders, documents]
  );

  const mentionTargetMap = useMemo(
    () => new Map(mentionTargets.map((target) => [target.key, target])),
    [mentionTargets]
  );

  const selectedMentionKeys = useMemo(
    () =>
      mentionState.personaId === activePersona.id ? mentionState.keys : [],
    [mentionState, activePersona.id]
  );

  const selectedMentions = useMemo(
    () =>
      selectedMentionKeys
        .map((key) => mentionTargetMap.get(key))
        .filter((t): t is ScopeMentionTarget => Boolean(t)),
    [selectedMentionKeys, mentionTargetMap]
  );

  const activeScopeOverride = useMemo(
    () => resolveChatScopeOverride(selectedMentions),
    [selectedMentions]
  );

  const activeMention = useMemo(
    () => detectActiveAtMention(input, caretPos),
    [input, caretPos]
  );

  const isPopoverOpen = Boolean(
    llmConfigured &&
      !isStreaming &&
      activeMention &&
      activeMention.start !== dismissedAtStart
  );

  const filteredTargets = useMemo(() => {
    if (!activeMention) return [];
    return filterScopeMentionTargets(
      mentionTargets,
      activeMention.query,
      new Set(selectedMentionKeys),
      16
    );
  }, [activeMention, mentionTargets, selectedMentionKeys]);

  const groupedTargets = useMemo(() => {
    let flatIndex = 0;
    const groups: Array<{
      kind: ScopeMentionKind;
      label: string;
      items: Array<{ target: ScopeMentionTarget; flatIndex: number }>;
    }> = [];

    for (const kind of MENTION_GROUP_ORDER) {
      const matching = filteredTargets.filter((t) => t.kind === kind);
      if (matching.length === 0) continue;
      groups.push({
        kind,
        label: MENTION_GROUP_LABELS[kind],
        items: matching.map((target) => ({
          target,
          flatIndex: flatIndex++,
        })),
      });
    }
    return groups;
  }, [filteredTargets]);

  const orderedTargets = useMemo(
    () =>
      groupedTargets.flatMap((group) =>
        group.items.map((item) => item.target)
      ),
    [groupedTargets]
  );

  const safeHighlightedIndex =
    orderedTargets.length === 0
      ? 0
      : Math.min(highlightedIndex, orderedTargets.length - 1);

  useEffect(() => {
    if (!isPopoverOpen) return;
    optionRefs.current[safeHighlightedIndex]?.scrollIntoView({
      block: "nearest",
    });
  }, [isPopoverOpen, safeHighlightedIndex]);

  useEffect(() => {
    if (!isPopoverOpen || !activeMention) return;
    const handleOutsideMouseDown = (event: MouseEvent) => {
      if (
        composerRef.current &&
        !composerRef.current.contains(event.target as Node)
      ) {
        setDismissedAtStart(activeMention.start);
      }
    };
    document.addEventListener("mousedown", handleOutsideMouseDown);
    return () =>
      document.removeEventListener("mousedown", handleOutsideMouseDown);
  }, [isPopoverOpen, activeMention]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(140, Math.max(42, el.scrollHeight))}px`;
  }, [input]);

  useEffect(() => {
    const handleScroll = () => {
      const distanceFromBottom =
        document.documentElement.scrollHeight -
        (window.innerHeight + window.scrollY);
      stickToBottomRef.current = distanceFromBottom < 160;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const isNewMessage = messages.length > prevMessageCountRef.current;
    prevMessageCountRef.current = messages.length;

    if (isNewMessage || stickToBottomRef.current) {
      endRef.current?.scrollIntoView({ behavior: "auto", block: "end" });
    }
  }, [messages.length, messages[messages.length - 1]?.content]);

  const handleCopyAnswer = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => {
        setCopiedId((curr) => (curr === id ? null : curr));
      }, 2000);
    } catch {
      // Clipboard tidak tersedia pada browser tertentu
    }
  };

  const handleRemoveMention = (key: string) => {
    setMentionState((prev) => ({
      personaId: activePersona.id,
      keys: (prev.personaId === activePersona.id ? prev.keys : []).filter(
        (k) => k !== key
      ),
    }));
  };

  const handleClearMentions = () => {
    setMentionState({ personaId: activePersona.id, keys: [] });
  };

  const handleSelectMention = (target: ScopeMentionTarget) => {
    if (!activeMention) return;
    const { nextText, nextCaret } = applyScopeMentionSelection(
      input,
      activeMention,
      target
    );
    setInput(nextText);
    setCaretPos(nextCaret);
    setDismissedAtStart(null);
    setHighlightedIndex(0);
    setMentionState((prev) => {
      const existing = prev.personaId === activePersona.id ? prev.keys : [];
      if (existing.includes(target.key)) {
        return { personaId: activePersona.id, keys: existing };
      }
      return { personaId: activePersona.id, keys: [...existing, target.key] };
    });

    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(nextCaret, nextCaret);
    });
  };

  const handleInsertAtTrigger = () => {
    if (!llmConfigured || isStreaming) return;
    const el = textareaRef.current;
    const start = el?.selectionStart ?? input.length;
    const end = el?.selectionEnd ?? start;
    const before = input.slice(0, start);
    const after = input.slice(end);
    const needsLeadingSpace = before.length > 0 && !/[\s(\[]$/.test(before);
    const inserted = needsLeadingSpace ? " @" : "@";
    const nextText = before + inserted + after;
    const nextCaret = before.length + inserted.length;

    setInput(nextText);
    setCaretPos(nextCaret);
    setDismissedAtStart(null);
    setHighlightedIndex(0);

    requestAnimationFrame(() => {
      const targetEl = textareaRef.current;
      if (!targetEl) return;
      targetEl.focus();
      targetEl.setSelectionRange(nextCaret, nextCaret);
    });
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isStreaming || !llmConfigured) return;
    stickToBottomRef.current = true;
    const overrideToSend = activeScopeOverride;
    setInput("");
    setCaretPos(0);
    setDismissedAtStart(null);
    setHighlightedIndex(0);
    setMentionState({ personaId: activePersona.id, keys: [] });
    onSendMessage(trimmed, overrideToSend);
  };

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-105px)] max-w-4xl flex-col px-4 pt-5 md:px-8 md:pt-8 lg:min-h-[calc(100dvh-70px)]">
      {/* Header */}
      <div className="border-b border-[#E4E6EB] pb-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0 md:flex-1">
            <h1 className="headline-sm text-[#18181B]">
              Chat RAG Kontekstual
            </h1>
            <p className="body-sm mt-1.5 max-w-2xl text-[#52525B]">
              Tanya jawab multi-turn dengan jawaban streaming yang bersumber langsung dari dokumen terotorisasi pada Dynamic Scope aktif.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="compact"
              onClick={onOpenMobileScope}
              className="lg:hidden"
            >
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Scope ({activeScopeCount}/{totalPublishedCount})
              </span>
            </Button>

            {messages.length > 0 && (
              <Button
                variant="tertiary"
                size="compact"
                onClick={onClearChat}
                disabled={isStreaming}
                className="border border-[#CFD4DC]"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Percakapan Baru</span>
              </Button>
            )}
          </div>
        </div>

        <p className="caption mt-2.5 break-words font-mono text-[#52525B] tabular-nums">
          Persona: <span className="text-[#18181B]">{activePersona.name}</span> ({activePersona.unitCode}) · Model:{" "}
          <span className="text-[#18181B]">
            {llmConfigured ? llmModel : "Belum dikonfigurasi"}
          </span>{" "}
          · Scope aktif: {activeScopeCount}/{totalPublishedCount} dokumen
          {activePersona.role !== "member" && draftCount > 0 ? ` · ${draftCount} draft terisolasi` : ""}
        </p>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 space-y-5 py-5">
        {!llmConfigured ? (
          /* LLM Setup Banner when unconfigured */
          <Card className="border-[#0066AE]/30 bg-[#EBF4FB]/45">
            <div className="flex items-start gap-3">
              <Settings2
                className="mt-0.5 h-5 w-5 shrink-0 text-[#00528C]"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1 space-y-2.5">
                <div>
                  <p className="label-lg text-[#18181B]">
                    Siapkan Endpoint LLM OpenAI-Compatible untuk Mengaktifkan Chat RAG
                  </p>
                  <p className="body-sm mt-1 text-[#52525B]">
                    Tab <strong>Smart Search</strong> tetap berjalan normal tanpa LLM. Untuk mengaktifkan jawaban streaming di tab ini, tambahkan variabel berikut ke{" "}
                    <code>.env.local</code> atau Environment Variables Vercel:
                  </p>
                </div>

                <pre className="overflow-x-auto rounded-[6px] border border-[#CFD4DC] bg-[#FFFFFF] p-3 text-[12px] leading-5 text-[#18181B]">
{`LLM_BASE_URL="https://endpoint-llm-anda.com/v1"
LLM_MODEL="nama-model-anda"
LLM_API_KEY="opsional-jika-endpoint-pakai-bearer-token"`}
                </pre>

                {llmMissingEnv.length > 0 && (
                  <p className="caption text-[#52525B]">
                    Belum terisi:{" "}
                    <code className="font-mono">{llmMissingEnv.join(", ")}</code>
                  </p>
                )}

                <div className="pt-0.5">
                  <Button variant="secondary" size="compact" onClick={onGoToSearch}>
                    <Search className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Gunakan Smart Search Sekarang</span>
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ) : messages.length === 0 ? (
          /* Empty State Starter Prompts (only when LLM is configured) */
          <div className="space-y-3">
            <h2 className="label-md text-[#18181B]">
              Contoh pertanyaan RAG lintas dokumen
            </h2>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {STARTER_PROMPTS.map((item) => (
                <button
                  key={item.prompt}
                  type="button"
                  disabled={isStreaming}
                  onClick={() => {
                    stickToBottomRef.current = true;
                    onSendMessage(item.prompt);
                  }}
                  className="group tactile-card flex min-w-0 flex-col items-start justify-between rounded-[8px] border border-[#E4E6EB] bg-[#FFFFFF] px-3.5 py-3 text-left hover:border-[#0066AE] hover:bg-[#EBF4FB]/35 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                >
                  <span className="label-md break-words text-[#18181B] group-hover:text-[#00528C]">
                    &ldquo;{item.prompt}&rdquo;
                  </span>
                  <span className="caption mt-1 text-[#52525B]">
                    {item.note}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Conversation Thread */
          <div className="space-y-4">
            {messages.map((msg, index) => {
              if (msg.role === "user") {
                const overrideMentions = msg.scopeOverride?.mentions ?? [];
                const overrideDocCount = msg.scopeOverride?.docIds.length ?? 0;
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="min-w-0 max-w-[90%] rounded-[8px] border border-[#E4E6EB] bg-[#F6F7F9] px-4 py-3 text-[#18181B] sm:max-w-[78%]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="label-sm text-[#52525B]">Pertanyaan</p>
                        {overrideMentions.length > 0 && (
                          <span className="inline-flex flex-wrap items-center gap-1 rounded-[4px] border border-[#0066AE]/25 bg-[#EBF4FB] px-1.5 py-0.5 text-[11px] font-medium text-[#00528C]">
                            <span>
                              Fokus:{" "}
                              {overrideMentions.map((m) => `@${m.label}`).join(", ")}
                            </span>
                            <span className="font-mono tabular-nums text-[#0066AE]">
                              · {overrideDocCount} dok
                            </span>
                          </span>
                        )}
                      </div>
                      <p className="body-sm mt-1 whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-[#18181B]">
                        {msg.content}
                      </p>
                    </div>
                  </div>
                );
              }

              const prevUserItem =
                index > 0 && messages[index - 1]?.role === "user"
                  ? messages[index - 1]
                  : null;
              const prevUserMsg = prevUserItem?.content ?? "";
              const usedScopeOverride = Boolean(
                prevUserItem?.scopeOverride &&
                  prevUserItem.scopeOverride.mentions.length > 0
              );
              const sources = msg.sources ?? [];
              const isCopied = copiedId === msg.id;

              return (
                <Card
                  key={msg.id}
                  className="min-w-0 space-y-3 border-[#E4E6EB] bg-[#FFFFFF]"
                >
                  {/* Assistant Header */}
                  <div className="flex flex-col gap-2 border-b border-[#E4E6EB] pb-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="label-md text-[#00528C]">CARI by IIP</span>
                      {msg.model && (
                        <span className="caption max-w-[220px] truncate font-mono text-[#52525B]">
                          · {msg.model}
                        </span>
                      )}
                      {msg.isStreaming && (
                        <span
                          role="status"
                          aria-live="polite"
                          className="inline-flex items-center gap-1 text-[12px] text-[#00528C]"
                        >
                          <Loader2
                            className="h-3 w-3 animate-spin"
                            aria-hidden="true"
                          />
                          <span>Menyusun jawaban...</span>
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {typeof msg.retrievalLatencyMs === "number" && (
                        <span className="caption font-mono tabular-nums text-[#52525B]">
                          Qdrant {msg.retrievalLatencyMs} ms
                          {typeof msg.totalLatencyMs === "number"
                            ? ` · Total ${msg.totalLatencyMs} ms`
                            : ""}
                        </span>
                      )}

                      {!msg.isStreaming && msg.content && (
                        <Button
                          variant="tertiary"
                          size="compact"
                          onClick={() => handleCopyAnswer(msg.id, msg.content)}
                          className="border border-[#E4E6EB]"
                          aria-label="Salin jawaban"
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#00528C]" aria-hidden="true" />
                              <span>Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Salin</span>
                            </>
                          )}
                        </Button>
                      )}

                      {msg.querySpec && (
                        <Button
                          variant="tertiary"
                          size="compact"
                          onClick={() =>
                            onInspectQuery(
                              prevUserMsg,
                              msg.querySpec ?? null,
                              msg.retrievalLatencyMs ?? 0
                            )
                          }
                          className="border border-[#CFD4DC]"
                        >
                          <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Inspeksi Qdrant</span>
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Error Alert (preserving retrieved sources as fallback) */}
                  {msg.error && (
                    <div className="flex items-start gap-2.5 rounded-[8px] border border-[#D04437]/40 bg-[#FEF2F1] p-3">
                      <AlertCircle
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#B42318]"
                        aria-hidden="true"
                      />
                      <div className="min-w-0 text-[13px]">
                        <p className="font-medium text-[#B42318]">
                          Respons LLM bermasalah
                        </p>
                        <p className="mt-0.5 break-words text-[#18181B]">
                          {msg.error}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Streamed Markdown Answer */}
                  {msg.content ? (
                    <div className="min-w-0">
                      <MarkdownContent content={msg.content} />
                    </div>
                  ) : msg.isStreaming ? (
                    <div
                      role="status"
                      aria-live="polite"
                      className="flex items-center gap-2 py-1 text-[#52525B]"
                    >
                      <Loader2
                        className="h-4 w-4 animate-spin text-[#0066AE]"
                        aria-hidden="true"
                      />
                      <span className="body-sm">
                        Mengambil konteks Qdrant &amp; menunggu token pertama LLM...
                      </span>
                    </div>
                  ) : null}

                  {/* Empty Scope Helper */}
                  {msg.emptyScope &&
                    !usedScopeOverride &&
                    activeScopeCount < totalPublishedCount && (
                    <div className="pt-1">
                      <Button
                        variant="primary"
                        size="compact"
                        onClick={onSelectAllScope}
                      >
                        Pilih Semua Dokumen Published ({totalPublishedCount})
                      </Button>
                    </div>
                  )}

                  {/* Flat Divided Source Citations (zero nested boxes) */}
                  {sources.length > 0 && (
                    <div className="border-t border-[#E4E6EB] pt-3">
                      <p className="label-sm text-[#52525B]">
                        Sumber Rujukan Qdrant ({sources.length} potongan teratas)
                      </p>
                      <div className="mt-1.5 divide-y divide-[#E4E6EB] border-t border-[#E4E6EB]">
                        {sources.map((src, idx) => (
                          <button
                            key={src.pointId}
                            type="button"
                            onClick={() =>
                              onOpenDocument(src.docId, src.sectionTitle)
                            }
                            className="group flex min-h-[44px] w-full items-center justify-between gap-3 py-2 text-left transition-colors hover:bg-[#F6F7F9] active:bg-[#ECEEF1] px-1.5 cursor-pointer"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[12px]">
                                <span className="font-mono font-semibold text-[#00528C]">
                                  [{idx + 1}]
                                </span>
                                <span className="font-medium text-[#18181B]">
                                  {src.projectName}
                                </span>
                                <span className="text-[#65656F]" aria-hidden="true">
                                  ·
                                </span>
                                <span className="truncate font-medium text-[#18181B] group-hover:text-[#00528C]">
                                  {src.docTitle}
                                </span>
                                <span className="text-[#65656F]" aria-hidden="true">
                                  ·
                                </span>
                                <span className="font-mono text-[11px] tabular-nums text-[#52525B]">
                                  RRF {src.score.toFixed(4)}
                                </span>
                              </div>
                              <p className="caption mt-0.5 truncate text-[#52525B]">
                                Bagian: {src.sectionTitle}
                              </p>
                            </div>
                            <ExternalLink
                              className="h-3.5 w-3.5 shrink-0 text-[#52525B] group-hover:text-[#00528C]"
                              aria-hidden="true"
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
            <div ref={endRef} />
          </div>
        )}
      </div>

      {/* Grounded Single-Container Composer Dock */}
      <form
        ref={composerRef}
        onSubmit={handleSubmit}
        className="sticky bottom-0 z-10 -mx-4 border-t border-[#E4E6EB] bg-[#FFFFFF] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:-mx-8 md:px-8"
      >
        <div className="relative">
          {/* @scope Autocomplete Popover */}
          {isPopoverOpen && activeMention && (
            <div
              id="chat-scope-mention-listbox"
              role="listbox"
              aria-label="Pilih cakupan dokumen sementara"
              className="absolute right-0 bottom-full left-0 z-30 mb-2 overflow-hidden rounded-[8px] border border-[#CFD4DC] bg-[#FFFFFF] shadow-[0_12px_32px_rgba(24,24,27,0.14)]"
            >
              <div className="max-h-[280px] overflow-y-auto">
                {orderedTargets.length === 0 ? (
                  <div className="px-3.5 py-4 text-center text-[13px] text-[#52525B]">
                    Tidak ada scope published yang cocok untuk{" "}
                    <span className="font-mono font-medium text-[#18181B]">
                      @{activeMention.query}
                    </span>
                    .
                  </div>
                ) : (
                  groupedTargets.map((group) => (
                    <div key={group.kind}>
                      <div className="caption sticky top-0 z-10 border-b border-[#E4E6EB] bg-[#F6F7F9] px-3 py-1.5 font-semibold text-[#52525B]">
                        {group.label}
                      </div>
                      {group.items.map(({ target, flatIndex }) => {
                        const isActive = flatIndex === safeHighlightedIndex;
                        return (
                          <button
                            key={target.key}
                            ref={(el) => {
                              optionRefs.current[flatIndex] = el;
                            }}
                            id={`scope-mention-opt-${flatIndex}`}
                            type="button"
                            role="option"
                            aria-selected={isActive}
                            onMouseDown={(e) => e.preventDefault()}
                            onMouseEnter={() => setHighlightedIndex(flatIndex)}
                            onClick={() => handleSelectMention(target)}
                            className={`flex w-full items-center justify-between gap-3 px-3 py-2 text-left transition-colors cursor-pointer ${
                              isActive
                                ? "bg-[#EBF4FB] text-[#00528C]"
                                : "bg-[#FFFFFF] text-[#18181B] hover:bg-[#F6F7F9]"
                            }`}
                          >
                            <div className="flex min-w-0 flex-1 items-center gap-2.5">
                              <ScopeKindIcon
                                kind={target.kind}
                                docFormat={target.docFormat}
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-[13px] font-medium">
                                  {target.label}
                                </p>
                                <p className="caption truncate text-[#52525B]">
                                  {target.subtitle}
                                </p>
                              </div>
                            </div>
                            <span className="caption shrink-0 font-mono tabular-nums text-[#52525B]">
                              {target.kind === "document"
                                ? target.docFormat === "postman"
                                  ? "API"
                                  : target.docFormat === "pdf"
                                  ? "PDF"
                                  : "MD"
                                : `${target.docIds.length} dok`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ))
                )}
              </div>
              <div className="hidden items-center justify-between border-t border-[#E4E6EB] bg-[#F6F7F9]/75 px-3 py-1.5 text-[11px] text-[#52525B] sm:flex">
                <span>
                  Fokus sementara untuk pesan ini saja (tidak mengubah sidebar)
                </span>
                <span className="font-mono">
                  ↑↓ pilih · Enter/Tab sisipkan · Esc tutup
                </span>
              </div>
            </div>
          )}

          <label htmlFor="chat-rag-input" className="sr-only">
            Tulis pertanyaan untuk Chat RAG
          </label>
          <div className="rounded-[8px] border border-[#CFD4DC] bg-[#FFFFFF] shadow-[0_1px_2px_rgba(24,24,27,0.05)] transition-colors focus-within:border-[#0066AE] focus-within:ring-2 focus-within:ring-[#0066AE]/25">
            {/* Temporary @scope Chip Bar */}
            {selectedMentions.length > 0 && activeScopeOverride && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E6EB] bg-[#F6F7F9]/65 px-2.5 py-2">
                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                  <span className="caption font-medium text-[#52525B]">
                    Fokus sementara:
                  </span>
                  {selectedMentions.map((m) => (
                    <span
                      key={m.key}
                      className="inline-flex max-w-full items-center gap-1 rounded-[4px] border border-[#0066AE]/25 bg-[#EBF4FB] px-2 py-0.5 text-[12px] font-medium text-[#00528C]"
                    >
                      <ScopeKindIcon
                        kind={m.kind}
                        docFormat={m.docFormat}
                        className="h-3 w-3 shrink-0"
                      />
                      <span className="truncate">@{m.label}</span>
                      <span className="font-mono text-[11px] tabular-nums text-[#0066AE]">
                        ({m.docIds.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveMention(m.key)}
                        aria-label={`Hapus fokus ${m.label}`}
                        className="ml-0.5 rounded-[3px] p-0.5 text-[#00528C] hover:bg-[#0066AE]/15 cursor-pointer"
                      >
                        <X className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="caption font-mono tabular-nums text-[#52525B]">
                    {activeScopeOverride.docIds.length} dok
                  </span>
                  {selectedMentions.length > 1 && (
                    <button
                      type="button"
                      onClick={handleClearMentions}
                      className="caption font-medium text-[#52525B] hover:text-[#18181B] cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="flex items-end gap-2 p-1.5">
              <button
                type="button"
                disabled={!llmConfigured || isStreaming}
                onClick={handleInsertAtTrigger}
                aria-label="Fokuskan scope dengan @"
                title="Ketik @ untuk fokus scope sementara"
                className="flex h-10 w-9 shrink-0 items-center justify-center rounded-[6px] text-[#52525B] transition-colors hover:bg-[#F6F7F9] hover:text-[#00528C] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                <AtSign className="h-4 w-4" aria-hidden="true" />
              </button>

              <textarea
                ref={textareaRef}
                id="chat-rag-input"
                rows={1}
                value={input}
                disabled={!llmConfigured}
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={isPopoverOpen}
                aria-controls={
                  isPopoverOpen ? "chat-scope-mention-listbox" : undefined
                }
                aria-activedescendant={
                  isPopoverOpen && orderedTargets[safeHighlightedIndex]
                    ? `scope-mention-opt-${safeHighlightedIndex}`
                    : undefined
                }
                onChange={(e) => {
                  const nextValue = e.target.value;
                  const nextCaret = e.target.selectionStart ?? nextValue.length;
                  setInput(nextValue);
                  setCaretPos(nextCaret);
                  setDismissedAtStart(null);
                  setHighlightedIndex(0);
                }}
                onClick={(e) => {
                  setCaretPos(e.currentTarget.selectionStart ?? input.length);
                }}
                onKeyUp={(e) => {
                  if (
                    e.key === "ArrowDown" ||
                    e.key === "ArrowUp" ||
                    e.key === "Enter" ||
                    e.key === "Escape"
                  ) {
                    return;
                  }
                  setCaretPos(e.currentTarget.selectionStart ?? input.length);
                }}
                onKeyDown={(e) => {
                  if (isPopoverOpen && activeMention) {
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      if (orderedTargets.length > 0) {
                        setHighlightedIndex(
                          (safeHighlightedIndex + 1) % orderedTargets.length
                        );
                      }
                      return;
                    }
                    if (e.key === "ArrowUp") {
                      e.preventDefault();
                      if (orderedTargets.length > 0) {
                        setHighlightedIndex(
                          (safeHighlightedIndex - 1 + orderedTargets.length) %
                            orderedTargets.length
                        );
                      }
                      return;
                    }
                    if ((e.key === "Enter" && !e.shiftKey) || e.key === "Tab") {
                      if (orderedTargets[safeHighlightedIndex]) {
                        e.preventDefault();
                        handleSelectMention(
                          orderedTargets[safeHighlightedIndex]
                        );
                        return;
                      }
                    }
                    if (e.key === "Escape") {
                      e.preventDefault();
                      setDismissedAtStart(activeMention.start);
                      return;
                    }
                  }

                  if (
                    e.key === "Backspace" &&
                    input === "" &&
                    selectedMentions.length > 0
                  ) {
                    e.preventDefault();
                    const last = selectedMentions[selectedMentions.length - 1];
                    handleRemoveMention(last.key);
                    return;
                  }

                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit();
                  }
                }}
                placeholder={
                  llmConfigured
                    ? "Tulis pertanyaan atau ketik @ untuk fokus scope..."
                    : "Konfigurasi LLM_BASE_URL & LLM_MODEL dulu..."
                }
                className="body-sm min-h-[42px] max-h-[140px] min-w-0 flex-1 resize-none overflow-y-auto bg-transparent px-1.5 py-2.5 leading-5 text-[#18181B] placeholder:text-[#65656F] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-65"
              />

              {isStreaming ? (
                <Button
                  type="button"
                  variant="danger"
                  onClick={onStopStreaming}
                  className="h-11 shrink-0 px-4 sm:h-10"
                >
                  <Square
                    className="h-3.5 w-3.5 fill-current"
                    aria-hidden="true"
                  />
                  <span>Hentikan</span>
                </Button>
              ) : (
                <Button
                  type="submit"
                  variant="primary"
                  disabled={!llmConfigured || !input.trim()}
                  className="h-11 shrink-0 px-4 sm:h-10 sm:px-5"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Kirim</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
