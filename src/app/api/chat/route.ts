import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { documents, orgUnits } from "@/db/schema";
import { getEnvStatus, getLlmConfig } from "@/lib/env";
import { canReadDocument, getReadableQdrantUnitIds } from "@/lib/org-access";
import { resolvePersonaFromRequest } from "@/lib/personas";
import { hybridSearch } from "@/lib/qdrant";
import {
  buildRagMessages,
  buildRetrievalQuery,
  formatSseEvent,
  normalizeChatCompletionsUrl,
  parseOpenAiSseLines,
} from "@/lib/rag";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { serializeOrgUnit } from "@/lib/serializers";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const chatRequestSchema = z.object({
  query: z.string().trim().min(1, "Pertanyaan tidak boleh kosong.").max(1000),
  selectedDocIds: z.array(z.string().min(1)).max(200),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(4000),
      })
    )
    .max(12)
    .optional(),
  limit: z.number().int().min(1).max(8).optional(),
  scopeOverrideLabels: z.array(z.string().trim().min(1).max(160)).max(20).optional(),
});

export async function POST(request: Request) {
  const envStatus = getEnvStatus();
  if (!envStatus.configured) {
    return NextResponse.json(
      {
        error: "Konfigurasi .env.local belum lengkap untuk menjalankan pencarian.",
        missingEnv: envStatus.missingEnv,
      },
      { status: 503 }
    );
  }

  const llmConfig = getLlmConfig();
  if (!llmConfig.configured || !llmConfig.baseUrl || !llmConfig.model) {
    return NextResponse.json(
      {
        error:
          "Endpoint LLM OpenAI-compatible belum dikonfigurasi. Isi LLM_BASE_URL dan LLM_MODEL terlebih dahulu.",
        llmUnconfigured: true,
        missingEnv: llmConfig.missingEnv,
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const parsed = chatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Parameter chat tidak valid.",
      },
      { status: 400 }
    );
  }

  try {
    const ip = getClientIp(request);
    const rate = await checkRateLimit({
      key: `chat:${ip}`,
      limit: 20,
      windowSeconds: 60,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Batas chat RAG tercapai (maks 20 permintaan/menit). Coba lagi dalam ${rate.retryAfterSeconds} detik.`,
          retryAfterSeconds: rate.retryAfterSeconds,
        },
        { status: 429 }
      );
    }

    const activePersona = resolvePersonaFromRequest(request);
    const db = getDb();

    const [orgUnitRows, publishedRows] = await Promise.all([
      db.select().from(orgUnits).orderBy(asc(orgUnits.sortOrder)),
      db
        .select({
          id: documents.id,
          status: documents.status,
          ownerUnitId: documents.ownerUnitId,
          sharedUnitIds: documents.sharedUnitIds,
        })
        .from(documents)
        .where(eq(documents.status, "published")),
    ]);

    const serializedOrgUnits = orgUnitRows.map(serializeOrgUnit);
    const authorizedPublishedIds = new Set(
      publishedRows
        .filter((doc) =>
          canReadDocument(
            activePersona,
            {
              status: doc.status,
              ownerUnitId: doc.ownerUnitId,
              sharedUnitIds: Array.isArray(doc.sharedUnitIds)
                ? doc.sharedUnitIds
                : [],
            },
            serializedOrgUnits
          )
        )
        .map((doc) => doc.id)
    );

    const safeSelectedDocIds = parsed.data.selectedDocIds.filter((id) =>
      authorizedPublishedIds.has(id)
    );
    const allowedScopeUnitIds = getReadableQdrantUnitIds(
      activePersona,
      serializedOrgUnits
    );

    const history = parsed.data.history ?? [];
    const scopeOverrideLabels = parsed.data.scopeOverrideLabels ?? [];
    const hasScopeOverride = scopeOverrideLabels.length > 0;
    const retrievalQuery = buildRetrievalQuery(parsed.data.query, history, {
      skipHistoryEnrichment: hasScopeOverride,
    });
    const searchResult = await hybridSearch({
      query: retrievalQuery,
      selectedDocIds: safeSelectedDocIds,
      allowedScopeUnitIds,
      limit: parsed.data.limit ?? 5,
    });

    const encoder = new TextEncoder();
    const requestStart = performance.now();

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const enqueue = (event: string, data: unknown) => {
          controller.enqueue(encoder.encode(formatSseEvent(event, data)));
        };

        try {
          enqueue("meta", {
            retrievalLatencyMs: searchResult.latencyMs,
            sources: searchResult.results,
            querySpec: searchResult.querySpec,
            model: llmConfig.model,
            emptyScope: Boolean(searchResult.emptyScope),
          });

          // Zero-Hallucination Gate: jangan panggil LLM bila scope kosong atau 0 hasil Qdrant
          if (searchResult.emptyScope) {
            enqueue("delta", {
              text: "Tidak ada dokumen Published yang dicentang pada **Dynamic Scope**. Aktifkan minimal satu dokumen di sidebar kiri agar Chat RAG dapat mengambil konteks.",
            });
            enqueue("done", {
              totalLatencyMs: Math.max(1, Math.round(performance.now() - requestStart)),
            });
            controller.close();
            return;
          }

          if (searchResult.results.length === 0) {
            const noResultsText = hasScopeOverride
              ? `Informasi tidak ditemukan pada fokus scope (${scopeOverrideLabels
                  .map((label) => `@${label}`)
                  .join(", ")}) yang dipilih. Coba perluas pilihan @scope atau ajukan pertanyaan tanpa filter @ agar menggunakan cakupan sidebar.`
              : "Informasi tidak ditemukan pada cakupan dokumen aktif yang dipilih. Periksa apakah project terkait sudah dicentang atau apakah dokumen target masih berstatus **Draft** (terisolasi dari Qdrant).";
            enqueue("delta", {
              text: noResultsText,
            });
            enqueue("done", {
              totalLatencyMs: Math.max(1, Math.round(performance.now() - requestStart)),
            });
            controller.close();
            return;
          }

          const messages = buildRagMessages({
            query: parsed.data.query,
            history,
            sources: searchResult.results,
          });

          const abortController = new AbortController();
          const timeoutId = setTimeout(
            () => abortController.abort(new Error("Upstream LLM timeout")),
            llmConfig.timeoutMs
          );
          const onClientAbort = () => abortController.abort();
          request.signal.addEventListener("abort", onClientAbort, { once: true });

          try {
            const headers: Record<string, string> = {
              "Content-Type": "application/json",
              Accept: "text/event-stream",
            };
            if (llmConfig.apiKey) {
              headers.Authorization = `Bearer ${llmConfig.apiKey}`;
            }

            const targetUrl = normalizeChatCompletionsUrl(llmConfig.baseUrl!);
            const upstream = await fetch(targetUrl, {
              method: "POST",
              headers,
              body: JSON.stringify({
                model: llmConfig.model,
                messages,
                temperature: llmConfig.temperature,
                max_tokens: llmConfig.maxTokens,
                stream: true,
              }),
              signal: abortController.signal,
            });

            if (!upstream.ok || !upstream.body) {
              const errBody = await upstream.text().catch(() => "");
              const conciseErr = errBody.trim().slice(0, 260);
              enqueue("error", {
                message: `Endpoint LLM mengembalikan status ${upstream.status}${
                  conciseErr ? `: ${conciseErr}` : "."
                }`,
              });
              enqueue("done", {
                totalLatencyMs: Math.max(1, Math.round(performance.now() - requestStart)),
              });
              controller.close();
              return;
            }

            const reader = upstream.body.getReader();
            const decoder = new TextDecoder("utf-8");
            let sseBuffer = "";
            let emittedChars = 0;

            while (true) {
              const { value, done } = await reader.read();
              if (done) break;
              const textChunk = decoder.decode(value, { stream: true });
              const parsedSse = parseOpenAiSseLines(textChunk, sseBuffer);
              sseBuffer = parsedSse.remaining;

              for (const delta of parsedSse.deltas) {
                emittedChars += delta.length;
                enqueue("delta", { text: delta });
              }

              if (parsedSse.done) break;
            }

            const trailing = decoder.decode();
            if (trailing || sseBuffer) {
              const finalParsed = parseOpenAiSseLines(`${trailing}\n`, sseBuffer);
              for (const delta of finalParsed.deltas) {
                emittedChars += delta.length;
                enqueue("delta", { text: delta });
              }
            }

            if (emittedChars === 0) {
              enqueue("error", {
                message:
                  "Endpoint LLM tidak mengembalikan teks streaming. Pastikan endpoint mendukung format OpenAI `stream: true`.",
              });
            }

            enqueue("done", {
              totalLatencyMs: Math.max(1, Math.round(performance.now() - requestStart)),
            });
            controller.close();
          } finally {
            clearTimeout(timeoutId);
            request.signal.removeEventListener("abort", onClientAbort);
          }
        } catch (err) {
          if (request.signal.aborted) {
            controller.close();
            return;
          }
          const message =
            err instanceof Error
              ? err.message
              : "Gagal streaming respons dari endpoint LLM.";
          enqueue("error", { message });
          enqueue("done", {
            totalLatencyMs: Math.max(1, Math.round(performance.now() - requestStart)),
          });
          controller.close();
        }
      },
    });

    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal memproses permintaan Chat RAG.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
