import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { documents, folders, projects } from "@/db/schema";
import { chunkDocument } from "@/lib/chunker";
import { getEnvStatus } from "@/lib/env";
import { deleteDocumentPoints, upsertDocumentChunks } from "@/lib/qdrant";
import { scanForSecrets } from "@/lib/secret-scanner";
import { serializeDocument } from "@/lib/serializers";
import type { DocumentFormat, DocumentStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const MAX_CONTENT_CHARS = 50_000;

const updateDocumentSchema = z.object({
  projectId: z.string().trim().min(1).optional(),
  folderId: z.string().trim().min(1).nullable().optional(),
  title: z.string().trim().min(1).max(200).optional(),
  format: z.enum(["markdown", "postman", "pdf"]).optional(),
  status: z.enum(["draft", "published"]).optional(),
  author: z.string().trim().min(1).max(120).optional(),
  content: z
    .string()
    .trim()
    .min(1, "Konten dokumen tidak boleh kosong.")
    .max(MAX_CONTENT_CHARS, `Konten dokumen maksimal ${MAX_CONTENT_CHARS.toLocaleString("id-ID")} karakter.`)
    .optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const parsed = updateDocumentSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data pembaruan tidak valid." },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const existingRows = await db
      .select()
      .from(documents)
      .where(eq(documents.id, id))
      .limit(1);

    if (existingRows.length === 0) {
      return NextResponse.json({ error: "Dokumen tidak ditemukan." }, { status: 404 });
    }

    const existing = existingRows[0];
    const nextProjectId = parsed.data.projectId ?? existing.projectId;
    const nextFolderId =
      parsed.data.folderId !== undefined
        ? parsed.data.folderId
        : nextProjectId !== existing.projectId
        ? null
        : existing.folderId ?? null;
    const nextTitle = parsed.data.title ?? existing.title;
    const nextFormat = (parsed.data.format ?? existing.format) as DocumentFormat;
    const nextStatus = (parsed.data.status ?? existing.status) as DocumentStatus;
    const nextAuthor = parsed.data.author ?? existing.author;
    const nextContent = parsed.data.content ?? existing.content;

    // FR-05 Zero-Secret Policy saat target status = published
    if (nextStatus === "published") {
      const secretScan = scanForSecrets(nextContent);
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

    const projectRows = await db
      .select()
      .from(projects)
      .where(eq(projects.id, nextProjectId))
      .limit(1);

    if (projectRows.length === 0) {
      return NextResponse.json({ error: "Project tujuan tidak ditemukan." }, { status: 404 });
    }

    const project = projectRows[0];

    if (nextFolderId !== null) {
      const folderRows = await db
        .select({ id: folders.id, projectId: folders.projectId })
        .from(folders)
        .where(eq(folders.id, nextFolderId))
        .limit(1);

      if (folderRows.length === 0) {
        return NextResponse.json({ error: "Subfolder tujuan tidak ditemukan." }, { status: 404 });
      }
      if (folderRows[0].projectId !== project.id) {
        return NextResponse.json(
          { error: "Subfolder tujuan tidak termasuk dalam project dokumen." },
          { status: 400 }
        );
      }
    }

    const needsQdrantSync =
      nextProjectId !== existing.projectId ||
      nextTitle !== existing.title ||
      nextFormat !== existing.format ||
      nextStatus !== existing.status ||
      nextContent !== existing.content;

    let chunkCount = existing.chunkCount;
    let syncLatencyMs = 0;

    if (needsQdrantSync) {
      const syncStart = performance.now();

      // Selalu bersihkan point lama di Qdrant sebelum re-upsert atau tarik ke Draft
      await deleteDocumentPoints(id);

      chunkCount = 0;
      if (nextStatus === "published") {
        const chunks = chunkDocument({
          projectName: project.name,
          docTitle: nextTitle,
          docFormat: nextFormat,
          content: nextContent,
        });

        chunkCount = await upsertDocumentChunks({
          docId: id,
          projectId: project.id,
          projectName: project.name,
          docTitle: nextTitle,
          docFormat: nextFormat,
          chunks,
        });
      }

      syncLatencyMs = Math.max(1, Math.round(performance.now() - syncStart));
    }

    const now = new Date();

    const [updated] = await db
      .update(documents)
      .set({
        projectId: nextProjectId,
        folderId: nextFolderId,
        title: nextTitle,
        format: nextFormat,
        status: nextStatus,
        author: nextAuthor,
        content: nextContent,
        chunkCount,
        updatedAt: now,
      })
      .where(eq(documents.id, id))
      .returning();

    return NextResponse.json({
      document: serializeDocument(updated),
      syncLatencyMs,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal memperbarui dokumen.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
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

  const { id } = await context.params;

  try {
    const db = getDb();
    const existingRows = await db
      .select({ id: documents.id })
      .from(documents)
      .where(eq(documents.id, id))
      .limit(1);

    if (existingRows.length === 0) {
      return NextResponse.json({ error: "Dokumen tidak ditemukan." }, { status: 404 });
    }

    await deleteDocumentPoints(id);
    await db.delete(documents).where(eq(documents.id, id));

    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal menghapus dokumen.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
