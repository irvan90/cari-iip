"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Bot,
  Code2,
  ExternalLink,
  Filter,
  Loader2,
  MessageSquarePlus,
  Search,
  Send,
  Settings2,
  Square,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import type {
  ChatMessageItem,
  QdrantQuerySpec,
  UserRole,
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
  role: UserRole;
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
    prompt: "Bandingkan IP server Prod dan database Prod antara AHLI dan PortalKu",
    note: "Sintesis lintas dokumen inventaris server & DB",
  },
  {
    prompt: "Apa penyebab layar TV DADU blank hitam dan bagaimana langkah mitigasinya?",
    note: "Ringkasan runbook common issues DADU",
  },
  {
    prompt: "Sebutkan semua ID Service Request (SR) yang statusnya masih In Progress",
    note: "Agregasi SR lintas aplikasi aktif di scope",
  },
  {
    prompt: "Jelaskan arsitektur, tech stack, dan endpoint healthcheck ForumKu",
    note: "Ringkasan arsitektur & monitoring ForumKu",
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
  role,
  onOpenMobileScope,
  onSelectAllScope,
  onGoToSearch,
  onOpenDocument,
  onInspectQuery,
}: ChatRagViewProps) {
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, messages[messages.length - 1]?.content]);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isStreaming || !llmConfigured) return;
    setInput("");
    onSendMessage(trimmed);
  };

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-5 px-4 py-6 md:px-8 md:py-8">
      {/* Header */}
      <div className="border-b border-[#E5E7EB] pb-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="headline-sm text-[#292A2E]">
                Chat RAG Kontekstual
              </h1>
              <Chip variant={llmConfigured ? "primary" : "outline"} shape="tag">
                <span>
                  {llmConfigured ? `Model: ${llmModel}` : "LLM Belum Dikonfigurasi"}
                </span>
              </Chip>
            </div>
            <p className="body-sm mt-1.5 max-w-2xl text-[#575962]">
              Tanya jawab multi-turn dengan streaming jawaban dari endpoint OpenAI-compatible, berbasis konteks asli Qdrant Hybrid Search sesuai Dynamic Scope aktif.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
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
                className="border border-[#D1D5DB]"
              >
                <MessageSquarePlus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Percakapan Baru</span>
              </Button>
            )}
          </div>
        </div>

        <p className="caption mt-2.5 font-mono text-[#575962] tabular-nums">
          Qdrant Hybrid (RRF) -&gt; OpenAI-Compatible Stream · Scope aktif:{" "}
          {activeScopeCount}/{totalPublishedCount} dokumen ({projectCount} project
          {role === "admin" && draftCount > 0 ? ` · ${draftCount} draft terisolasi` : ""})
        </p>
      </div>

      {/* LLM Setup Banner when unconfigured */}
      {!llmConfigured && (
        <Card className="border-[#1868DB]/30 bg-[#EDF4FF]/45">
          <div className="flex items-start gap-3">
            <Settings2
              className="mt-0.5 h-5 w-5 shrink-0 text-[#1559BC]"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1 space-y-2.5">
              <div>
                <p className="label-lg text-[#292A2E]">
                  Siapkan Endpoint LLM OpenAI-Compatible untuk Mengaktifkan Chat RAG
                </p>
                <p className="body-sm mt-1 text-[#575962]">
                  Tab <strong>Smart Search</strong> tetap berjalan normal tanpa LLM. Untuk mengaktifkan jawaban streaming di tab ini, tambahkan variabel berikut ke{" "}
                  <code>.env.local</code> atau Environment Variables Vercel:
                </p>
              </div>

              <pre className="overflow-x-auto rounded-[6px] border border-[#D1D5DB] bg-[#FFFFFF] p-3 text-[12px] leading-5 text-[#292A2E]">
{`LLM_BASE_URL="https://endpoint-llm-anda.com/v1"
LLM_MODEL="nama-model-anda"
LLM_API_KEY="opsional-jika-endpoint-pakai-bearer-token"`}
              </pre>

              {llmMissingEnv.length > 0 && (
                <p className="caption text-[#575962]">
                  Belum terisi: <code className="font-mono">{llmMissingEnv.join(", ")}</code>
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
      )}

      {/* Empty State Starter Prompts */}
      {messages.length === 0 ? (
        <div className="space-y-4">
          <div>
            <h2 className="label-md text-[#292A2E]">
              Contoh pertanyaan RAG lintas dokumen
            </h2>
            <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
              {STARTER_PROMPTS.map((item) => (
                <button
                  key={item.prompt}
                  type="button"
                  disabled={!llmConfigured || isStreaming}
                  onClick={() => onSendMessage(item.prompt)}
                  className="group flex flex-col items-start justify-between rounded-[8px] border border-[#E5E7EB] bg-[#FFFFFF] px-3.5 py-3 text-left transition-colors hover:border-[#1868DB] hover:bg-[#EDF4FF]/35 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                >
                  <span className="label-md text-[#292A2E] group-hover:text-[#1559BC]">
                    &ldquo;{item.prompt}&rdquo;
                  </span>
                  <span className="caption mt-1 text-[#575962]">
                    {item.note}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Conversation Thread */
        <div className="space-y-4">
          {messages.map((msg, index) => {
            if (msg.role === "user") {
              return (
                <div
                  key={msg.id}
                  className="flex justify-end"
                >
                  <div className="max-w-[88%] rounded-[12px] border border-[#1868DB]/25 bg-[#EDF4FF]/70 px-4 py-3 text-[#292A2E] sm:max-w-[78%]">
                    <div className="mb-1 flex items-center gap-1.5 text-[12px] font-medium text-[#1559BC]">
                      <User className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Anda</span>
                    </div>
                    <p className="body-sm whitespace-pre-wrap break-words text-[#292A2E]">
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

            return (
              <Card key={msg.id} className="space-y-3 border-[#E5E7EB] bg-[#FFFFFF]">
                {/* Assistant Card Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] pb-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#EDF4FF] text-[#1559BC]">
                      <Bot className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                    <span className="label-md text-[#292A2E]">Asisten CARI·IIP</span>
                    {msg.model && (
                      <span className="caption font-mono text-[#575962]">
                        · {msg.model}
                      </span>
                    )}
                    {msg.isStreaming && (
                      <span className="inline-flex items-center gap-1 text-[12px] text-[#1559BC]">
                        <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                        <span>Streaming...</span>
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {typeof msg.retrievalLatencyMs === "number" && (
                      <span className="caption font-mono tabular-nums text-[#575962]">
                        Qdrant {msg.retrievalLatencyMs} ms
                        {typeof msg.totalLatencyMs === "number"
                          ? ` · Total ${msg.totalLatencyMs} ms`
                          : ""}
                      </span>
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
                        className="border border-[#D1D5DB]"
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
                      <p className="mt-0.5 break-words text-[#292A2E]">{msg.error}</p>
                    </div>
                  </div>
                )}

                {/* Streamed Markdown Answer */}
                {msg.content ? (
                  <MarkdownContent content={msg.content} />
                ) : msg.isStreaming ? (
                  <div className="flex items-center gap-2 py-1 text-[#575962]">
                    <Loader2 className="h-4 w-4 animate-spin text-[#1868DB]" aria-hidden="true" />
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

                {/* Clickable Qdrant Source Citations */}
                {sources.length > 0 && (
                  <div className="border-t border-[#E5E7EB] pt-3">
                    <p className="label-sm text-[#575962]">
                      Sumber Rujukan Qdrant ({sources.length} potongan teratas)
                    </p>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {sources.map((src, idx) => (
                        <button
                          key={src.pointId}
                          type="button"
                          onClick={() => onOpenDocument(src.docId, src.sectionTitle)}
                          className="group flex items-start justify-between gap-2 rounded-[8px] border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-left transition-colors hover:border-[#1868DB] hover:bg-[#EDF4FF]/45 cursor-pointer"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 text-[12px]">
                              <span className="font-mono font-semibold text-[#1559BC]">
                                [{idx + 1}]
                              </span>
                              <span className="font-medium text-[#292A2E] truncate">
                                {src.projectName}
                              </span>
                              <span className="text-[#666870]">·</span>
                              <span className="font-mono text-[11px] tabular-nums text-[#575962]">
                                RRF {src.score.toFixed(4)}
                              </span>
                            </div>
                            <p className="caption mt-0.5 truncate font-medium text-[#292A2E] group-hover:text-[#1559BC]">
                              {src.docTitle}
                            </p>
                            <p className="caption truncate text-[#575962]">
                              Bagian: {src.sectionTitle}
                            </p>
                          </div>
                          <ExternalLink
                            className="mt-1 h-3.5 w-3.5 shrink-0 text-[#575962] group-hover:text-[#1559BC]"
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

      {/* Chat Composer */}
      <form
        onSubmit={handleSubmit}
        className="sticky bottom-3 rounded-[12px] border border-[#D1D5DB] bg-[#FFFFFF] p-3 shadow-[0_6px_20px_rgba(41,42,46,0.08)]"
      >
        <label htmlFor="chat-rag-input" className="sr-only">
          Tulis pertanyaan untuk Chat RAG
        </label>
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-end">
          <textarea
            id="chat-rag-input"
            rows={2}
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
                ? "Tanyakan sesuatu tentang AHLI, DADU, PortalKu, atau ForumKu (Enter untuk kirim, Shift+Enter baris baru)..."
                : "Isi LLM_BASE_URL dan LLM_MODEL terlebih dahulu untuk mengaktifkan Chat RAG..."
            }
            className="body-sm min-h-[56px] max-h-[160px] flex-1 resize-y rounded-[8px] border border-[#E5E7EB] bg-[#F7F8FA] px-3 py-2 text-[#292A2E] placeholder:text-[#666870] focus-visible:border-[#1868DB] focus-visible:bg-[#FFFFFF] focus-visible:ring-2 focus-visible:ring-[#1868DB]/25 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-65"
          />

          <div className="flex shrink-0 justify-end gap-2">
            {isStreaming ? (
              <Button
                type="button"
                variant="danger"
                onClick={onStopStreaming}
                className="h-11 px-4"
              >
                <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>Hentikan</span>
              </Button>
            ) : (
              <Button
                type="submit"
                variant="primary"
                disabled={!llmConfigured || !input.trim()}
                className="h-11 px-5"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Kirim</span>
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}
