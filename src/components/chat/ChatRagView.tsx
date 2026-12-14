"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  Code2,
  Copy,
  ExternalLink,
  Filter,
  Loader2,
  MessageSquarePlus,
  Search,
  Send,
  Settings2,
  Square,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import type {
  ChatMessageItem,
  DemoPersona,
  QdrantQuerySpec,
} from "@/lib/types";

interface ChatRagViewProps {
  messages: ChatMessageItem[];
  isStreaming: boolean;
  onSendMessage: (text: string) => void;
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
  onOpenMobileScope,
  onSelectAllScope,
  onGoToSearch,
  onOpenDocument,
  onInspectQuery,
}: ChatRagViewProps) {
  const [input, setInput] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const prevMessageCountRef = useRef(messages.length);
  const stickToBottomRef = useRef(true);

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

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isStreaming || !llmConfigured) return;
    stickToBottomRef.current = true;
    setInput("");
    onSendMessage(trimmed);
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
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="min-w-0 max-w-[90%] rounded-[8px] border border-[#E4E6EB] bg-[#F6F7F9] px-4 py-3 text-[#18181B] sm:max-w-[78%]">
                      <p className="label-sm text-[#52525B]">Pertanyaan</p>
                      <p className="body-sm mt-1 whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-[#18181B]">
                        {msg.content}
                      </p>
                    </div>
                  </div>
                );
              }

              const prevUserMsg =
                index > 0 && messages[index - 1]?.role === "user"
                  ? messages[index - 1].content
                  : "";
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
                  {msg.emptyScope && activeScopeCount < totalPublishedCount && (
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
        onSubmit={handleSubmit}
        className="sticky bottom-0 z-10 -mx-4 border-t border-[#E4E6EB] bg-[#FFFFFF] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:-mx-8 md:px-8"
      >
        <label htmlFor="chat-rag-input" className="sr-only">
          Tulis pertanyaan untuk Chat RAG
        </label>
        <div className="flex items-end gap-2 rounded-[8px] border border-[#CFD4DC] bg-[#FFFFFF] p-1.5 shadow-[0_1px_2px_rgba(24,24,27,0.05)] transition-colors focus-within:border-[#0066AE] focus-within:ring-2 focus-within:ring-[#0066AE]/25">
          <textarea
            ref={textareaRef}
            id="chat-rag-input"
            rows={1}
            value={input}
            disabled={!llmConfigured}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
            placeholder={
              llmConfigured
                ? "Tulis pertanyaan untuk Chat RAG..."
                : "Konfigurasi LLM_BASE_URL & LLM_MODEL dulu..."
            }
            className="body-sm min-h-[42px] max-h-[140px] min-w-0 flex-1 resize-none overflow-y-auto bg-transparent px-2.5 py-2.5 leading-5 text-[#18181B] placeholder:text-[#65656F] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-65"
          />

          {isStreaming ? (
            <Button
              type="button"
              variant="danger"
              onClick={onStopStreaming}
              className="h-11 shrink-0 px-4 sm:h-10"
            >
              <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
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
      </form>
    </div>
  );
}
