import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { documents, folders, orgUnits, projects } from "@/db/schema";
import { getEnvStatus } from "@/lib/env";
import { canManageUnit } from "@/lib/org-access";
import { resolvePersonaFromRequest } from "@/lib/personas";
import { serializeFolder, serializeOrgUnit } from "@/lib/serializers";

export const dynamic = "force-dynamic";

const renameFolderSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama subfolder wajib diisi.")
    .max(80, "Nama subfolder maksimal 80 karakter."),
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
  const activePersona = resolvePersonaFromRequest(request);
  if (activePersona.role === "member") {
    return NextResponse.json(
      { error: "Akses ditolak: mode Member tidak dapat mengubah subfolder." },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const parsed = renameFolderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Nama subfolder tidak valid." },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const [orgUnitRows, existingRows] = await Promise.all([
      db.select().from(orgUnits).orderBy(asc(orgUnits.sortOrder)),
      db.select().from(folders).where(eq(folders.id, id)).limit(1),
    ]);

    if (existingRows.length === 0) {
      return NextResponse.json({ error: "Subfolder tidak ditemukan." }, { status: 404 });
    }

    const existing = existingRows[0];
    const projectRows = await db
      .select({ orgUnitId: projects.orgUnitId })
      .from(projects)
      .where(eq(projects.id, existing.projectId))
      .limit(1);
    const serializedOrgUnits = orgUnitRows.map(serializeOrgUnit);
    if (
      projectRows.length > 0 &&
      !canManageUnit(activePersona, projectRows[0].orgUnitId, serializedOrgUnits)
    ) {
      return NextResponse.json(
        {
          error: `Akses ditolak: ${activePersona.name} tidak memiliki izin mengubah subfolder pada project ini.`,
        },
        { status: 403 }
      );
    }

    const siblingFolders = await db
      .select()
      .from(folders)
      .where(eq(folders.projectId, existing.projectId));

    const normalizedName = parsed.data.name.toLowerCase();
    const hasDuplicate = siblingFolders.some(
      (f) =>
        f.id !== id &&
        (f.parentId ?? null) === (existing.parentId ?? null) &&
        f.name.trim().toLowerCase() === normalizedName
    );
    if (hasDuplicate) {
      return NextResponse.json(
        { error: `Subfolder "${parsed.data.name}" sudah ada pada lokasi ini.` },
        { status: 409 }
      );
    }

    const [updated] = await db
      .update(folders)
      .set({ name: parsed.data.name })
      .where(eq(folders.id, id))
      .returning();

    return NextResponse.json({ folder: serializeFolder(updated) });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal mengubah nama subfolder.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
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
  const activePersona = resolvePersonaFromRequest(request);
  if (activePersona.role === "member") {
    return NextResponse.json(
      { error: "Akses ditolak: mode Member tidak dapat menghapus subfolder." },
      { status: 403 }
    );
  }

  try {
    const db = getDb();
    const [orgUnitRows, existingRows] = await Promise.all([
      db.select().from(orgUnits).orderBy(asc(orgUnits.sortOrder)),
      db.select().from(folders).where(eq(folders.id, id)).limit(1),
    ]);

    if (existingRows.length === 0) {
      return NextResponse.json({ error: "Subfolder tidak ditemukan." }, { status: 404 });
    }

    const existing = existingRows[0];
    const projectRows = await db
      .select({ orgUnitId: projects.orgUnitId })
      .from(projects)
      .where(eq(projects.id, existing.projectId))
      .limit(1);
    const serializedOrgUnits = orgUnitRows.map(serializeOrgUnit);
    if (
      projectRows.length > 0 &&
      !canManageUnit(activePersona, projectRows[0].orgUnitId, serializedOrgUnits)
    ) {
      return NextResponse.json(
        {
          error: `Akses ditolak: ${activePersona.name} tidak memiliki izin menghapus subfolder pada project ini.`,
        },
        { status: 403 }
      );
    }

    const movedToParentId = existing.parentId ?? null;

    // Pindahkan seluruh dokumen & sub-subfolder anak ke induk agar tidak ada data hilang
    await db
      .update(documents)
      .set({ folderId: movedToParentId })
      .where(eq(documents.folderId, id));

    await db
      .update(folders)
      .set({ parentId: movedToParentId })
      .where(eq(folders.parentId, id));

    await db.delete(folders).where(eq(folders.id, id));

    return NextResponse.json({
      deleted: true,
      id,
      movedToParentId,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal menghapus subfolder.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
