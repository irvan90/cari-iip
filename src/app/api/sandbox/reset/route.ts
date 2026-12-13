import { NextResponse } from "next/server";
import { getEnvStatus } from "@/lib/env";
import { checkRateLimit } from "@/lib/rate-limit";
import { resetSandboxData } from "@/lib/sandbox-service";

export const dynamic = "force-dynamic";

export async function POST() {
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

    const result = await resetSandboxData();
    return NextResponse.json({
      ok: true,
      projects: result.projects,
      folders: result.folders,
      documents: result.documents,
      totalChunksIndexed: result.totalChunksIndexed,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal mereset data sandbox.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
