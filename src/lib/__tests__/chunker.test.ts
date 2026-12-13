import { describe, expect, it } from "vitest";
import { chunkDocument } from "@/lib/chunker";

describe("chunkDocument (Contextual Chunking)", () => {
  it("memecah Markdown berdasarkan heading ## dan menyisipkan context prefix", () => {
    const markdown = `# Judul Dokumen

Pengantar singkat layanan.

## Arsitektur Antrean

Menggunakan message broker untuk retry.

## Setup Lokal

Jalankan pnpm dev di port 8080.`;

    const chunks = chunkDocument({
      projectName: "Payment Gateway",
      docTitle: "README.md",
      docFormat: "markdown",
      content: markdown,
    });

    expect(chunks).toHaveLength(3);
    expect(chunks[0].sectionTitle).toBe("Judul Dokumen");
    expect(chunks[1].sectionTitle).toBe("Arsitektur Antrean");
    expect(chunks[1].contextHeader).toBe(
      "[Project: Payment Gateway | Dokumen: README.md | Tipe: Markdown | Bagian: Arsitektur Antrean]"
    );
    expect(chunks[1].contextualText.startsWith(chunks[1].contextHeader)).toBe(true);
    expect(chunks[2].sectionTitle).toBe("Setup Lokal");
  });

  it("menjaga 1 endpoint Postman tetap utuh menjadi 1 chunk", () => {
    const postmanMd = `# Payment API

## [POST] Create Transaction

**Endpoint:** \`POST https://api-stg.internal.co.id/payment/v2/transactions\`

\`\`\`json
{"payment_method": "QRIS", "amount": 150000}
\`\`\`

## [GET] Check Status

**Endpoint:** \`GET https://api-stg.internal.co.id/payment/v2/transactions/1\``;

    const chunks = chunkDocument({
      projectName: "Payment Gateway",
      docTitle: "Payment_API_v2.postman_collection.json",
      docFormat: "postman",
      content: postmanMd,
    });

    expect(chunks).toHaveLength(3);
    expect(chunks[1].sectionTitle).toBe("[POST] Create Transaction");
    expect(chunks[1].contextHeader).toContain("Tipe: Postman API");
    expect(chunks[1].rawContent).toContain('"payment_method": "QRIS"');
    expect(chunks[2].sectionTitle).toBe("[GET] Check Status");
  });

  it("memecah bagian panjang (>1600 karakter) dengan overlap sambil menjaga sectionTitle", () => {
    const para = "Ini adalah paragraf runbook mitigasi insiden koneksi database PostgreSQL yang cukup panjang. ".repeat(
      10
    );
    const longMarkdown = `## Langkah Mitigasi\n\n${para}\n\n${para}\n\n${para}`;

    const chunks = chunkDocument({
      projectName: "Core Infrastructure",
      docTitle: "Runbook.pdf",
      docFormat: "pdf",
      content: longMarkdown,
    });

    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks[0].sectionTitle).toContain("Langkah Mitigasi (1/");
    expect(chunks[0].contextHeader).toContain("Tipe: PDF");
  });
});
