import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { projects } from "@/db/schema";
import { getEnvStatus } from "@/lib/env";
import { serializeProject } from "@/lib/serializers";

export const dynamic = "force-dynamic";

const createProjectSchema = z.object({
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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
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
    const slug = parsed.data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 24);
    const id = `proj-${slug || "team"}-${crypto.randomUUID().slice(0, 4)}`;

    const [created] = await db
      .insert(projects)
      .values({
        id,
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
