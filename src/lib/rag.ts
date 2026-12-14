import type { ChatHistoryMessage, SearchResultItem } from "@/lib/types";

export interface OpenAiChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

const MAX_HISTORY_MESSAGES = 6;
const MAX_HISTORY_CHARS = 1200;

/**
 * Menormalisasi URL base OpenAI-compatible menjadi endpoint `/chat/completions`.
 */
export function normalizeChatCompletionsUrl(baseUrl: string): string {
  const trimmed = baseUrl.trim().replace(/\/+$/, "");
  if (!trimmed) {
    throw new Error("LLM_BASE_URL tidak boleh kosong.");
  }
  if (trimmed.endsWith("/chat/completions")) {
    return trimmed;
  }
  return `${trimmed}/chat/completions`;
}

/**
 * Memperkaya pertanyaan lanjutan yang singkat dengan pertanyaan pengguna sebelumnya
 * agar retrieval Qdrant tetap mempertahankan konteks aplikasi/entitas.
 */
export function buildRetrievalQuery(
  query: string,
  history: ChatHistoryMessage[] = [],
  options?: { skipHistoryEnrichment?: boolean }
): string {
  const trimmed = query.trim();
  if (!trimmed) return "";
  if (options?.skipHistoryEnrichment) return trimmed;

  if (trimmed.length < 80 && history.length > 0) {
    for (let i = history.length - 1; i >= 0; i--) {
      const item = history[i];
      if (item.role === "user" && item.content.trim()) {
        const prev = item.content.trim().slice(0, 180);
        if (prev.toLowerCase() !== trimmed.toLowerCase()) {
          return `${prev} — ${trimmed}`;
        }
        break;
      }
    }
  }

  return trimmed;
}

/**
 * Menyusun potongan hasil Qdrant menjadi blok konteks bernomor [1]..[N].
 */
export function buildRagContext(sources: SearchResultItem[]): string {
  return sources
    .map((item, idx) => {
      const refNum = idx + 1;
      const formatLabel =
        item.docFormat === "postman"
          ? "Postman API"
          : item.docFormat === "pdf"
          ? "PDF"
          : "Markdown";
      const unitInfo = item.ownerUnitName ? `Unit: ${item.ownerUnitName} | ` : "";
      return [
        `[${refNum}] ${unitInfo}Project: ${item.projectName} | Dokumen: ${item.docTitle} | Format: ${formatLabel} | Bagian: ${item.sectionTitle}`,
        item.rawContent.trim(),
      ].join("\n");
    })
    .join("\n\n---\n\n");
}

const RAG_SYSTEM_PROMPT = `Anda adalah asisten pengetahuan enterprise CARI by IIP yang menjawab pertanyaan karyawan hanya berdasarkan konteks dokumen yang diberikan.

Aturan wajib:
1. Jawab HANYA menggunakan fakta yang tertulis pada bagian "Konteks Dokumen Aktif" bernomor [1], [2], dst.
2. Sertakan sitasi bernomor inline seperti [1] atau [1][2] pada setiap klaim, aturan kerja, jadwal freeze, hasil UAT, BRD, IP server, port, ID Service Request, endpoint, atau langkah mitigasi yang Anda kutip.
3. DILARANG KERAS mengarang, menebak, atau mengubah angka IP, port, hostname, ID Service Request (SR-*), ID defect, tanggal jadwal, nama database, atau URL yang tidak ada di konteks.
4. Jika konteks tidak memuat jawaban yang diminta, nyatakan secara jujur dan singkat bahwa informasi tersebut tidak ditemukan pada cakupan dokumen aktif atau tidak dibagikan ke unit Anda.
5. Gunakan bahasa Indonesia yang jelas, ringkas, dan terstruktur (poin atau tabel bila relevan).`;

/**
 * Menyusun array `messages` standar OpenAI Chat Completions dengan strict grounding.
 */
export function buildRagMessages(params: {
  query: string;
  history?: ChatHistoryMessage[];
  sources: SearchResultItem[];
}): OpenAiChatMessage[] {
  const history = (params.history ?? [])
    .filter((m) => m.content.trim().length > 0)
    .slice(-MAX_HISTORY_MESSAGES)
    .map((m) => ({
      role: m.role,
      content: m.content.trim().slice(0, MAX_HISTORY_CHARS),
    }));

  const contextBlock = buildRagContext(params.sources);
  const userMessage = [
    "Konteks Dokumen Aktif:",
    contextBlock,
    "",
    "Pertanyaan Pengguna:",
    params.query.trim(),
  ].join("\n");

  return [
    { role: "system", content: RAG_SYSTEM_PROMPT },
    ...history,
    { role: "user", content: userMessage },
  ];
}

export interface ParsedSseResult {
  deltas: string[];
  done: boolean;
  remaining: string;
}

/**
 * Mem-parse stream SSE format OpenAI (`data: {"choices":[{"delta":{"content":"..."}}]}`)
 * secara aman meskipun chunk TCP terpotong di tengah baris.
 */
export function parseOpenAiSseLines(chunk: string, buffer = ""): ParsedSseResult {
  const combined = buffer + chunk;
  const lines = combined.split(/\r?\n/);
  const remaining = lines.pop() ?? "";

  const deltas: string[] = [];
  let done = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith(":")) continue;
    if (!line.startsWith("data:")) continue;

    const payload = line.slice(5).trim();
    if (!payload) continue;
    if (payload === "[DONE]") {
      done = true;
      continue;
    }

    try {
      const parsed = JSON.parse(payload) as {
        choices?: Array<{
          delta?: { content?: unknown };
          message?: { content?: unknown };
        }>;
      };
      const choice = parsed.choices?.[0];
      const deltaContent = choice?.delta?.content;
      if (typeof deltaContent === "string" && deltaContent.length > 0) {
        deltas.push(deltaContent);
        continue;
      }
      const messageContent = choice?.message?.content;
      if (typeof messageContent === "string" && messageContent.length > 0) {
        deltas.push(messageContent);
      }
    } catch {
      // Abaikan baris JSON parsial atau non-standar dari provider
    }
  }

  return { deltas, done, remaining };
}

export function formatSseEvent(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}
