import { extractText, getDocumentProxy } from "unpdf";

export interface ParsedPdfResult {
  title: string;
  markdown: string;
  pageCount: number;
}

/**
 * Ekstraksi teks PDF berbasis serverless-compatible `unpdf`.
 * Mengembalikan Markdown terstruktur per halaman agar chunker dapat memecah konteks dengan rapi.
 */
export async function extractPdfToMarkdown(
  buffer: ArrayBuffer,
  fileName: string
): Promise<ParsedPdfResult> {
  const uint8 = new Uint8Array(buffer);
  const pdf = await getDocumentProxy(uint8);

  try {
    const { totalPages, text } = await extractText(pdf, { mergePages: false });
    const baseTitle = fileName.replace(/\.pdf$/i, "").trim() || "Dokumen PDF";

    const pageBlocks: string[] = [];
    text.forEach((pageText, index) => {
      const cleaned = pageText
        .replace(/\r\n/g, "\n")
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();

      if (cleaned) {
        pageBlocks.push(`## Halaman ${index + 1}\n\n${cleaned}`);
      }
    });

    if (pageBlocks.length === 0) {
      throw new Error(
        "PDF tidak mengandung teks yang dapat diekstrak (kemungkinan berupa hasil scan gambar/OCR yang masuk rencana Fase 2)."
      );
    }

    const markdown = `# ${baseTitle}\n\n${pageBlocks.join("\n\n")}`;

    return {
      title: fileName,
      markdown,
      pageCount: totalPages,
    };
  } finally {
    try {
      await pdf.destroy();
    } catch {
      // Abaikan error pembersihan proxy
    }
  }
}
