import type { DocumentChunk, DocumentFormat } from "@/lib/types";

const MAX_SECTION_CHARS = 1600;
const CHUNK_OVERLAP_CHARS = 150;

export function formatTypeLabel(format: DocumentFormat): string {
  switch (format) {
    case "postman":
      return "Postman API";
    case "pdf":
      return "PDF";
    case "markdown":
    default:
      return "Markdown";
  }
}

export function buildContextHeader(params: {
  projectName: string;
  docTitle: string;
  docFormat: DocumentFormat;
  sectionTitle: string;
  ownerUnitName?: string;
  visibilityLabel?: string;
}): string {
  const unitPart = params.ownerUnitName ? `Unit: ${params.ownerUnitName} | ` : "";
  const scopePart = params.visibilityLabel ? `Scope: ${params.visibilityLabel} | ` : "";
  return `[${unitPart}${scopePart}Project: ${params.projectName} | Dokumen: ${params.docTitle} | Tipe: ${formatTypeLabel(params.docFormat)} | Bagian: ${params.sectionTitle}]`;
}

function splitLongSection(text: string): string[] {
  const trimmed = text.trim();
  if (trimmed.length <= MAX_SECTION_CHARS) {
    return [trimmed];
  }

  const paragraphs = trimmed.split(/\n{2,}/);
  const parts: string[] = [];
  let current = "";

  for (const para of paragraphs) {
    const cleanPara = para.trim();
    if (!cleanPara) continue;

    if (!current) {
      if (cleanPara.length <= MAX_SECTION_CHARS) {
        current = cleanPara;
      } else {
        // Hard-slice oversized single paragraph
        let offset = 0;
        while (offset < cleanPara.length) {
          parts.push(cleanPara.slice(offset, offset + MAX_SECTION_CHARS));
          if (offset + MAX_SECTION_CHARS >= cleanPara.length) break;
          offset += MAX_SECTION_CHARS - CHUNK_OVERLAP_CHARS;
        }
      }
      continue;
    }

    if (current.length + 2 + cleanPara.length <= MAX_SECTION_CHARS) {
      current = `${current}\n\n${cleanPara}`;
    } else {
      parts.push(current);
      const overlap = current.slice(-CHUNK_OVERLAP_CHARS).trim();
      current = overlap ? `${overlap}\n\n${cleanPara}` : cleanPara;
    }
  }

  if (current) {
    parts.push(current);
  }

  return parts.length > 0 ? parts : [trimmed];
}

interface RawSection {
  sectionTitle: string;
  body: string;
}

function splitMarkdownIntoSections(content: string, docTitle: string): RawSection[] {
  const lines = content.split(/\r?\n/);
  const sections: RawSection[] = [];

  let docHeading: string | null = null;
  let currentTitle: string | null = null;
  let buffer: string[] = [];

  const flush = () => {
    const body = buffer.join("\n").trim();
    if (!body) {
      buffer = [];
      return;
    }
    sections.push({
      sectionTitle: currentTitle ?? docHeading ?? docTitle,
      body,
    });
    buffer = [];
  };

  for (const line of lines) {
    const h1Match = /^#\s+(.+)$/.exec(line);
    if (h1Match && !docHeading && sections.length === 0 && buffer.length === 0) {
      docHeading = h1Match[1].trim();
      buffer.push(line);
      continue;
    }

    const h2Match = /^##\s+(.+)$/.exec(line);
    if (h2Match) {
      flush();
      currentTitle = h2Match[1].trim();
      buffer.push(line);
      continue;
    }

    buffer.push(line);
  }

  flush();

  if (sections.length === 0 && content.trim()) {
    sections.push({
      sectionTitle: docTitle,
      body: content.trim(),
    });
  }

  return sections;
}

/**
 * Contextual Chunker (Bagian 5.3 PRD).
 * Memecah dokumen per heading `## ` (termasuk 1 endpoint Postman = 1 chunk)
 * dan menyisipkan context header sebelum dikirim ke Qdrant Cloud Inference.
 */
export function chunkDocument(params: {
  projectName: string;
  docTitle: string;
  docFormat: DocumentFormat;
  content: string;
  ownerUnitName?: string;
  visibilityLabel?: string;
}): DocumentChunk[] {
  const sections = splitMarkdownIntoSections(params.content, params.docTitle);
  const chunks: DocumentChunk[] = [];
  let chunkIndex = 0;

  for (const section of sections) {
    // Jangan memecah endpoint Postman agar 1 endpoint selalu utuh dalam 1 point Qdrant
    const parts =
      params.docFormat === "postman" ? [section.body] : splitLongSection(section.body);

    for (let i = 0; i < parts.length; i++) {
      const partLabel =
        parts.length > 1 ? `${section.sectionTitle} (${i + 1}/${parts.length})` : section.sectionTitle;
      const contextHeader = buildContextHeader({
        projectName: params.projectName,
        docTitle: params.docTitle,
        docFormat: params.docFormat,
        sectionTitle: partLabel,
        ownerUnitName: params.ownerUnitName,
        visibilityLabel: params.visibilityLabel,
      });

      const rawContent = parts[i].trim();
      if (!rawContent) continue;

      chunks.push({
        chunkIndex,
        sectionTitle: partLabel,
        contextHeader,
        rawContent,
        contextualText: `${contextHeader}\n${rawContent}`,
      });
      chunkIndex++;
    }
  }

  return chunks;
}
