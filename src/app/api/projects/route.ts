import crypto from "node:crypto";
import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { orgUnits, projects } from "@/db/schema";
import { getEnvStatus } from "@/lib/env";
import { canManageUnit } from "@/lib/org-access";
import { resolvePersonaFromRequest } from "@/lib/personas";
import { serializeOrgUnit, serializeProject } from "@/lib/serializers";

export const dynamic = "force-dynamic";

const createProjectSchema = z.object({
  orgUnitId: z.string().trim().min(1, "Unit organisasi pemilik wajib dipilih."),
  name: z.string().trim().min(2, "Nama project minimal 2 karakter.").max(80),
  description: z.string().trim().max(240).default(""),
  color: z.enum(["primary", "neutral", "muted"]).default("primary"),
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

  const activePersona = resolvePersonaFromRequest(request);
  if (activePersona.role === "member") {
    return NextResponse.json(
      {
        error:
          "Akses ditolak: mode Member bersifat Read-Only dan tidak dapat membuat Space/Project baru.",
      },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Payload JSON tidak valid." },
      { status: 400 }
    );
  }

  const parsed = createProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data project tidak valid." },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const orgUnitRows = await db
      .select()
      .from(orgUnits)
      .orderBy(asc(orgUnits.sortOrder));
    const serializedOrgUnits = orgUnitRows.map(serializeOrgUnit);

    const targetUnit = serializedOrgUnits.find(
      (u) => u.id === parsed.data.orgUnitId
    );
    if (!targetUnit) {
      return NextResponse.json(
        { error: "Unit organisasi tidak ditemukan." },
        { status: 404 }
      );
    }

    if (
      !canManageUnit(activePersona, parsed.data.orgUnitId, serializedOrgUnits)
    ) {
      return NextResponse.json(
        {
          error: `Akses ditolak: ${activePersona.name} hanya dapat membuat project di bawah ${activePersona.unitName}.`,
        },
        { status: 403 }
      );
    }

    const slug = parsed.data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 24);
    const id = `proj-${slug || "space"}-${crypto.randomUUID().slice(0, 4)}`;

    const [created] = await db
      .insert(projects)
      .values({
        id,
        orgUnitId: parsed.data.orgUnitId,
        name: parsed.data.name,
        description: parsed.data.description,
        color: parsed.data.color,
        createdAt: new Date(),
      })
      .returning();

    return NextResponse.json(
      { project: serializeProject(created) },
      { status: 201 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal membuat project baru.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
