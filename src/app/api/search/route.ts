import { asc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { documents, orgUnits } from "@/db/schema";
import { getEnvStatus } from "@/lib/env";
import { canReadDocument, getReadableQdrantUnitIds } from "@/lib/org-access";
import { resolvePersonaFromRequest } from "@/lib/personas";
import { hybridSearch } from "@/lib/qdrant";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { serializeOrgUnit } from "@/lib/serializers";

export const dynamic = "force-dynamic";

const searchSchema = z.object({
  query: z.string().trim().min(1, "Kata kunci pencarian tidak boleh kosong.").max(500),
  selectedDocIds: z.array(z.string().min(1)).max(200),
  limit: z.number().int().min(1).max(10).optional(),
});

export async function POST(request: Request) {
  const envStatus = getEnvStatus();
  if (!envStatus.configured) {
    return NextResponse.json(
      {
        error: "Konfigurasi .env.local belum lengkap untuk menjalankan pencarian.",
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

  const parsed = searchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Parameter pencarian tidak valid.",
      },
      { status: 400 }
    );
  }

  try {
    const ip = getClientIp(request);
    const rate = await checkRateLimit({
      key: `search:${ip}`,
      limit: 30,
      windowSeconds: 60,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Batas pencarian sandbox tercapai (maks 30 permintaan/menit). Coba lagi dalam ${rate.retryAfterSeconds} detik.`,
          retryAfterSeconds: rate.retryAfterSeconds,
        },
        { status: 429 }
      );
    }

    const activePersona = resolvePersonaFromRequest(request);
    const db = getDb();

    const [orgUnitRows, publishedRows] = await Promise.all([
      db.select().from(orgUnits).orderBy(asc(orgUnits.sortOrder)),
      db
        .select({
          id: documents.id,
          status: documents.status,
          ownerUnitId: documents.ownerUnitId,
          sharedUnitIds: documents.sharedUnitIds,
        })
        .from(documents)
        .where(eq(documents.status, "published")),
    ]);

    const serializedOrgUnits = orgUnitRows.map(serializeOrgUnit);
    const authorizedPublishedIds = new Set(
      publishedRows
        .filter((doc) =>
          canReadDocument(
            activePersona,
            {
              status: doc.status,
              ownerUnitId: doc.ownerUnitId,
              sharedUnitIds: Array.isArray(doc.sharedUnitIds)
                ? doc.sharedUnitIds
                : [],
            },
            serializedOrgUnits
          )
        )
        .map((doc) => doc.id)
    );

    const safeSelectedDocIds = parsed.data.selectedDocIds.filter((id) =>
      authorizedPublishedIds.has(id)
    );
    const allowedScopeUnitIds = getReadableQdrantUnitIds(
      activePersona,
      serializedOrgUnits
    );

    const result = await hybridSearch({
      query: parsed.data.query,
      selectedDocIds: safeSelectedDocIds,
      allowedScopeUnitIds,
      limit: parsed.data.limit ?? 5,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal menjalankan query hybrid di Qdrant.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
