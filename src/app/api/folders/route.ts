import crypto from "node:crypto";
import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { folders, orgUnits, projects } from "@/db/schema";
import { getEnvStatus } from "@/lib/env";
import { canManageUnit } from "@/lib/org-access";
import { resolvePersonaFromRequest } from "@/lib/personas";
import { serializeFolder, serializeOrgUnit } from "@/lib/serializers";

export const dynamic = "force-dynamic";

const createFolderSchema = z.object({
  projectId: z.string().trim().min(1, "Project wajib dipilih."),
  parentId: z.string().trim().min(1).nullable().optional(),
  name: z
    .string()
    .trim()
    .min(1, "Nama subfolder wajib diisi.")
    .max(80, "Nama subfolder maksimal 80 karakter."),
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

  const parsed = createFolderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data subfolder tidak valid." },
      { status: 400 }
    );
  }

  const { projectId, name } = parsed.data;
  const parentId = parsed.data.parentId ?? null;

  const activePersona = resolvePersonaFromRequest(request);
  if (activePersona.role === "member") {
    return NextResponse.json(
      {
        error:
          "Akses ditolak: mode Member tidak dapat membuat subfolder.",
      },
      { status: 403 }
    );
  }

  try {
    const db = getDb();

    const [orgUnitRows, projectRows] = await Promise.all([
      db.select().from(orgUnits).orderBy(asc(orgUnits.sortOrder)),
      db
        .select({ id: projects.id, orgUnitId: projects.orgUnitId })
        .from(projects)
        .where(eq(projects.id, projectId))
        .limit(1),
    ]);

    if (projectRows.length === 0) {
      return NextResponse.json({ error: "Project tidak ditemukan." }, { status: 404 });
    }

    const serializedOrgUnits = orgUnitRows.map(serializeOrgUnit);
    if (
      !canManageUnit(activePersona, projectRows[0].orgUnitId, serializedOrgUnits)
    ) {
      return NextResponse.json(
        {
          error: `Akses ditolak: ${activePersona.name} tidak memiliki izin mengelola subfolder pada project ini.`,
        },
        { status: 403 }
      );
    }

    const projectFolders = await db
      .select()
      .from(folders)
      .where(eq(folders.projectId, projectId));

    const folderMap = new Map(projectFolders.map((f) => [f.id, f]));

    if (parentId !== null) {
      const parent = folderMap.get(parentId);
      if (!parent) {
        return NextResponse.json(
          { error: "Folder induk tidak ditemukan pada project ini." },
          { status: 404 }
        );
      }

      // Hitung kedalaman folder induk (level 1 = langsung di bawah project)
      let depth = 1;
      let cursor = parent.parentId;
      const visited = new Set<string>([parent.id]);
      while (cursor) {
        if (visited.has(cursor)) break;
        visited.add(cursor);
        const ancestor = folderMap.get(cursor);
        if (!ancestor) break;
        depth += 1;
        cursor = ancestor.parentId;
      }

      if (depth >= 3) {
        return NextResponse.json(
          { error: "Kedalaman subfolder maksimal 3 tingkat." },
          { status: 400 }
        );
      }
    }

    const normalizedName = name.toLowerCase();
    const hasDuplicate = projectFolders.some(
      (f) => (f.parentId ?? null) === parentId && f.name.trim().toLowerCase() === normalizedName
    );
    if (hasDuplicate) {
      return NextResponse.json(
        { error: `Subfolder "${name}" sudah ada pada lokasi ini.` },
        { status: 409 }
      );
    }

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 24);
    const id = `fld-${slug || "sub"}-${crypto.randomUUID().slice(0, 4)}`;

    const [created] = await db
      .insert(folders)
      .values({
        id,
        projectId,
        parentId,
        name,
        createdAt: new Date(),
      })
      .returning();

    return NextResponse.json(
      { folder: serializeFolder(created) },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal membuat subfolder baru.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
