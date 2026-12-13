import { NextResponse } from "next/server";
import { getEnvStatus } from "@/lib/env";
import { canReadDocument } from "@/lib/org-access";
import { resolvePersonaFromRequest } from "@/lib/personas";
import { checkRateLimit } from "@/lib/rate-limit";
import { resetSandboxData } from "@/lib/sandbox-service";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const envStatus = getEnvStatus();
  if (!envStatus.configured) {
    return NextResponse.json(
      {
        error: "Konfigurasi .env.local belum lengkap untuk reset sandbox.",
        missingEnv: envStatus.missingEnv,
      },
      { status: 503 }
    );
  }

  try {
    const rate = await checkRateLimit({
      key: "reset:global",
      limit: 1,
      windowSeconds: 120,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Reset sandbox dibatasi 1 kali setiap 2 menit untuk menjaga kuota free tier. Coba lagi dalam ${rate.retryAfterSeconds} detik.`,
          retryAfterSeconds: rate.retryAfterSeconds,
        },
        { status: 429 }
      );
    }

    const activePersona = resolvePersonaFromRequest(request);
    const result = await resetSandboxData();
    const visibleDocs = result.documents.filter((doc) =>
      canReadDocument(activePersona, doc, result.orgUnits)
    );

    return NextResponse.json({
      ok: true,
      orgUnits: result.orgUnits,
      projects: result.projects,
      folders: result.folders,
      documents: visibleDocs,
      totalChunksIndexed: result.totalChunksIndexed,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal mereset data sandbox.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
