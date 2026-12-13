import crypto from "node:crypto";
import { count, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { documents, folders, projects } from "@/db/schema";
import { chunkDocument } from "@/lib/chunker";
import { getEnvStatus } from "@/lib/env";
import { upsertDocumentChunks } from "@/lib/qdrant";
import { scanForSecrets } from "@/lib/secret-scanner";
import { serializeDocument } from "@/lib/serializers";

export const dynamic = "force-dynamic";

const MAX_SANDBOX_DOCUMENTS = 50;
const MAX_CONTENT_CHARS = 50_000;

const createDocumentSchema = z.object({
  projectId: z.string().trim().min(1, "Project wajib dipilih."),
  folderId: z.string().trim().min(1).nullable().optional(),
  title: z.string().trim().min(1, "Judul dokumen wajib diisi.").max(200),
  format: z.enum(["markdown", "postman", "pdf"]),
  status: z.enum(["draft", "published"]),
  author: z.string().trim().min(1).max(120).default("Simulasi Admin IIP"),
  content: z
    .string()
    .trim()
    .min(1, "Konten dokumen tidak boleh kosong.")
    .max(MAX_CONTENT_CHARS, `Konten dokumen maksimal ${MAX_CONTENT_CHARS.toLocaleString("id-ID")} karakter.`),
});

export async function POST(request: Request) {
  const envStatus = getEnvStatus();
  if (!envStatus.configured) {
    return NextResponse.json(
      {
        error: "Konfigurasi .env.local belum lengkap.",
        missingEnv: envStatus.missingEnv,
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

  const parsed = createDocumentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data dokumen tidak valid." },
      { status: 400 }
    );
  }

  const data = parsed.data;

  // FR-05 Zero-Secret Policy: blokir keras saat publish
  if (data.status === "published") {
    const secretScan = scanForSecrets(data.content);
    if (secretScan.hasSecrets) {
      return NextResponse.json(
        {
          error:
            "Publikasi diblokir oleh Zero-Secret Policy. Hapus atau ganti kredensial sensitif dengan placeholder sebelum mempublikasikan.",
          findings: secretScan.findings,
        },
        { status: 422 }
      );
    }
  }

  try {
    const db = getDb();

    const [{ total }] = await db.select({ total: count() }).from(documents);
    if (total >= MAX_SANDBOX_DOCUMENTS) {
      return NextResponse.json(
        {
          error: `Batas maksimum sandbox (${MAX_SANDBOX_DOCUMENTS} dokumen) tercapai. Hapus dokumen lama atau klik Reset Data.`,
        },
        { status: 400 }
      );
    }

    const projectRows = await db
      .select()
      .from(projects)
      .where(eq(projects.id, data.projectId))
      .limit(1);

    if (projectRows.length === 0) {
      return NextResponse.json({ error: "Project tidak ditemukan." }, { status: 404 });
    }

    const project = projectRows[0];
    const folderId = data.folderId ?? null;

    if (folderId !== null) {
      const folderRows = await db
        .select({ id: folders.id, projectId: folders.projectId })
        .from(folders)
        .where(eq(folders.id, folderId))
        .limit(1);

      if (folderRows.length === 0) {
        return NextResponse.json({ error: "Subfolder tidak ditemukan." }, { status: 404 });
      }
      if (folderRows[0].projectId !== project.id) {
        return NextResponse.json(
          { error: "Subfolder tidak termasuk dalam project yang dipilih." },
          { status: 400 }
        );
      }
    }

    const docId = `doc-${crypto.randomUUID().slice(0, 8)}`;
    let chunkCount = 0;

    if (data.status === "published") {
      const chunks = chunkDocument({
        projectName: project.name,
        docTitle: data.title,
        docFormat: data.format,
        content: data.content,
      });

      chunkCount = await upsertDocumentChunks({
        docId,
        projectId: project.id,
        projectName: project.name,
        docTitle: data.title,
        docFormat: data.format,
        chunks,
      });
    }

    const now = new Date();
    const [inserted] = await db
      .insert(documents)
      .values({
        id: docId,
        projectId: project.id,
        folderId,
        title: data.title,
        format: data.format,
        status: data.status,
        author: data.author,
        content: data.content,
        chunkCount,
        updatedAt: now,
      })
      .returning();

    return NextResponse.json(
      { document: serializeDocument(inserted) },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal menyimpan dokumen.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
