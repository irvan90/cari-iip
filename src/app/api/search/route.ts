import { NextResponse } from "next/server";
import { z } from "zod";
import { getEnvStatus } from "@/lib/env";
import { hybridSearch } from "@/lib/qdrant";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const searchSchema = z.object({
  query: z.string().trim().min(1, "Kata kunci pencarian tidak boleh kosong.").max(500),
  selectedDocIds: z.array(z.string().min(1)).max(100),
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

    const result = await hybridSearch({
      query: parsed.data.query,
      selectedDocIds: parsed.data.selectedDocIds,
      limit: parsed.data.limit ?? 5,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Gagal menjalankan query hybrid di Qdrant.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
