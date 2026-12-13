import { NextResponse } from "next/server";
import { extractPdfToMarkdown } from "@/lib/pdf-parser";
import { parsePostmanCollection } from "@/lib/postman-parser";
import { scanForSecrets } from "@/lib/secret-scanner";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "File tidak ditemukan pada permintaan." },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json(
        { error: "File yang diunggah kosong." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "Ukuran file melebihi batas maksimum demo 2 MB." },
        { status: 413 }
      );
    }

    const fileName = file.name.trim() || "uploaded-document";
    const lowerName = fileName.toLowerCase();

    if (lowerName.endsWith(".json")) {
      const rawText = await file.text();
      let parsedJson: unknown;
      try {
        parsedJson = JSON.parse(rawText);
      } catch {
        return NextResponse.json(
          { error: "File JSON tidak valid dan gagal di-parse." },
          { status: 400 }
        );
      }

      const postman = parsePostmanCollection(parsedJson);
      const secretScan = scanForSecrets(postman.markdown);

      return NextResponse.json({
        format: "postman",
        title: fileName,
        content: postman.markdown,
        endpointCount: postman.endpointCount,
        secretScan,
      });
    }

    if (lowerName.endsWith(".pdf")) {
      const buffer = await file.arrayBuffer();
      const pdf = await extractPdfToMarkdown(buffer, fileName);
      const secretScan = scanForSecrets(pdf.markdown);

      return NextResponse.json({
        format: "pdf",
        title: fileName,
        content: pdf.markdown,
        pageCount: pdf.pageCount,
        secretScan,
      });
    }

    if (lowerName.endsWith(".md") || lowerName.endsWith(".txt")) {
      const content = (await file.text()).trim();
      if (!content) {
        return NextResponse.json(
          { error: "Isi file teks/Markdown kosong." },
          { status: 400 }
        );
      }

      const secretScan = scanForSecrets(content);
      return NextResponse.json({
        format: "markdown",
        title: fileName,
        content,
        secretScan,
      });
    }

    return NextResponse.json(
      {
        error:
          "Format file tidak didukung. Unggah file .md, .txt, .json (Postman Collection), atau .pdf.",
      },
      { status: 400 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal memproses file yang diunggah.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
