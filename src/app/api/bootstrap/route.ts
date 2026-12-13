import { asc, desc } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { documents, folders, orgUnits, projects } from "@/db/schema";
import { getEnvStatus, getLlmConfig } from "@/lib/env";
import { canReadDocument } from "@/lib/org-access";
import { DEMO_PERSONAS, resolvePersonaFromRequest } from "@/lib/personas";
import { checkQdrantHealth } from "@/lib/qdrant";
import {
  serializeDocument,
  serializeFolder,
  serializeOrgUnit,
  serializeProject,
} from "@/lib/serializers";
import type { BootstrapResponse } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const envStatus = getEnvStatus();
  const llmConfig = getLlmConfig();
  const activePersona = resolvePersonaFromRequest(request);

  if (!envStatus.configured) {
    const payload: BootstrapResponse = {
      configured: false,
      missingEnv: envStatus.missingEnv,
      orgUnits: [],
      personas: DEMO_PERSONAS,
      activePersona,
      projects: [],
      folders: [],
      documents: [],
      qdrantStatus: "unconfigured",
      llmConfigured: llmConfig.configured,
      llmModel: llmConfig.model,
      llmMissingEnv: llmConfig.missingEnv,
    };
    return NextResponse.json(payload);
  }

  try {
    const db = getDb();
    const [orgUnitRows, projectRows, folderRows, documentRows] =
      await Promise.all([
        db
          .select()
          .from(orgUnits)
          .orderBy(asc(orgUnits.sortOrder), asc(orgUnits.name)),
        db.select().from(projects).orderBy(asc(projects.createdAt)),
        db.select().from(folders).orderBy(asc(folders.name)),
        db.select().from(documents).orderBy(desc(documents.updatedAt)),
      ]);

    const serializedOrgUnits = orgUnitRows.map(serializeOrgUnit);
    const serializedDocs = documentRows
      .map(serializeDocument)
      .filter((doc) => canReadDocument(activePersona, doc, serializedOrgUnits));

    let qdrantStatus: "ready" | "error" = "ready";
    let qdrantError: string | undefined;

    try {
      const exists = await checkQdrantHealth();
      if (!exists) {
        qdrantStatus = "error";
        qdrantError =
          "Collection 'cari_iip_chunks' belum dibuat di Qdrant. Jalankan 'pnpm qdrant:setup' dan 'pnpm seed'.";
      }
    } catch (err) {
      qdrantStatus = "error";
      qdrantError =
        err instanceof Error ? err.message : "Gagal menghubungi Qdrant Cloud.";
    }

    const payload: BootstrapResponse = {
      configured: true,
      missingEnv: [],
      orgUnits: serializedOrgUnits,
      personas: DEMO_PERSONAS,
      activePersona,
      projects: projectRows.map(serializeProject),
      folders: folderRows.map(serializeFolder),
      documents: serializedDocs,
      qdrantStatus,
      qdrantError,
      llmConfigured: llmConfig.configured,
      llmModel: llmConfig.model,
      llmMissingEnv: llmConfig.missingEnv,
    };

    return NextResponse.json(payload);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Gagal memuat data awal dari Neon PostgreSQL.";
    return NextResponse.json(
      {
        error: message,
        hint: "Pastikan schema sudah di-push dengan 'pnpm db:push' dan data awal di-seed dengan 'pnpm seed'.",
      },
      { status: 500 }
    );
  }
}
