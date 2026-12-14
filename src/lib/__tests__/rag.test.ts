import { describe, expect, it } from "vitest";
import {
  buildRagContext,
  buildRagMessages,
  buildRetrievalQuery,
  normalizeChatCompletionsUrl,
  parseOpenAiSseLines,
} from "@/lib/rag";
import type { SearchResultItem } from "@/lib/types";

const SAMPLE_SOURCES: SearchResultItem[] = [
  {
    rank: 1,
    pointId: "pt-1",
    score: 0.0328,
    docId: "doc-ahli-infra-sr",
    chunkIndex: 0,
    projectId: "proj-ahli",
    projectName: "AHLI",
    ownerUnitId: "org-team-iip",
    ownerUnitName: "Tim IIP",
    visibilityLevel: "team",
    sharedUnitIds: ["org-team-iip"],
    docTitle: "Inventaris_Server_DB_&_SR_AHLI.md",
    docFormat: "markdown",
    sectionTitle: "Daftar Server Aplikasi & IP (Dev, UAT, Pilot, Prod)",
    rawContent: "| Prod | ahli-prd-app-01 | 10.30.41.10 | https://ahli.internal.co.id |",
    contextHeader:
      "[Project: AHLI | Dokumen: Inventaris_Server_DB_&_SR_AHLI.md | Tipe: Markdown | Bagian: Daftar Server Aplikasi & IP]",
  },
];

describe("rag helpers", () => {
  it("menormalisasi base URL OpenAI-compatible menjadi /chat/completions", () => {
    expect(normalizeChatCompletionsUrl("https://api.openai.com/v1")).toBe(
      "https://api.openai.com/v1/chat/completions"
    );
    expect(normalizeChatCompletionsUrl("https://llm.internal.co.id/v1/")).toBe(
      "https://llm.internal.co.id/v1/chat/completions"
    );
    expect(
      normalizeChatCompletionsUrl("https://llm.internal.co.id/v1/chat/completions")
    ).toBe("https://llm.internal.co.id/v1/chat/completions");
  });

  it("memperkaya query lanjutan singkat dengan konteks pertanyaan user sebelumnya", () => {
    const enriched = buildRetrievalQuery("kalau database prod-nya?", [
      { role: "user", content: "Berapa IP server aplikasi AHLI di Prod?" },
      { role: "assistant", content: "IP server aplikasi AHLI di Prod adalah 10.30.41.10 [1]." },
    ]);
    expect(enriched).toBe(
      "Berapa IP server aplikasi AHLI di Prod? — kalau database prod-nya?"
    );

    const standalone = buildRetrievalQuery(
      "Tolong jelaskan secara lengkap arsitektur, tech stack, integrasi layanan, serta prosedur rollback DADU",
      [{ role: "user", content: "Pertanyaan sebelumnya" }]
    );
    expect(standalone).not.toContain("Pertanyaan sebelumnya");

    const skipped = buildRetrievalQuery(
      "kalau database prod-nya?",
      [{ role: "user", content: "Berapa IP server aplikasi AHLI di Prod?" }],
      { skipHistoryEnrichment: true }
    );
    expect(skipped).toBe("kalau database prod-nya?");
  });

  it("menyusun konteks bernomor dan messages dengan strict grounding & batas histori", () => {
    const ctx = buildRagContext(SAMPLE_SOURCES);
    expect(ctx).toContain("[1] Unit: Tim IIP | Project: AHLI");
    expect(ctx).toContain("10.30.41.10");

    const history = Array.from({ length: 10 }, (_, idx) => ({
      role: (idx % 2 === 0 ? "user" : "assistant") as "user" | "assistant",
      content: `Pesan histori ${idx + 1}`,
    }));

    const messages = buildRagMessages({
      query: "Apa IP Prod AHLI?",
      history,
      sources: SAMPLE_SOURCES,
    });

    // 1 system + max 6 history + 1 current user = 8 messages
    expect(messages).toHaveLength(8);
    expect(messages[0].role).toBe("system");
    expect(messages[0].content).toContain("DILARANG KERAS mengarang");
    expect(messages[1].content).toBe("Pesan histori 5");
    expect(messages[7].role).toBe("user");
    expect(messages[7].content).toContain("Konteks Dokumen Aktif:");
    expect(messages[7].content).toContain("Pertanyaan Pengguna:\nApa IP Prod AHLI?");
  });

  it("mem-parse SSE OpenAI termasuk chunk terpotong antar buffer dan [DONE]", () => {
    const chunk1 =
      ': keepalive\n\ndata: {"choices":[{"delta":{"role":"assistant"}}]}\n\ndata: {"choices":[{"delta":{"content":"IP Prod "}}]}\n\ndata: {"choices":[{"delta":{"con';
    const res1 = parseOpenAiSseLines(chunk1, "");
    expect(res1.deltas).toEqual(["IP Prod "]);
    expect(res1.done).toBe(false);
    expect(res1.remaining).toBe('data: {"choices":[{"delta":{"con');

    const chunk2 = 'tent":"10.30.41.10 [1]"}}]}\n\ndata: [DONE]\n';
    const res2 = parseOpenAiSseLines(chunk2, res1.remaining);
    expect(res2.deltas).toEqual(["10.30.41.10 [1]"]);
    expect(res2.done).toBe(true);
    expect(res2.remaining).toBe("");
  });
});
