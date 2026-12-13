const PLACEHOLDER_FRAGMENTS = [
  "YOUR_USER",
  "YOUR_PASSWORD",
  "ep-your-host",
  "YOUR-CLUSTER-ID",
  "YOUR_QDRANT_API_KEY",
  "your-cluster",
];

function isConfiguredValue(value: string | undefined): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  return !PLACEHOLDER_FRAGMENTS.some((fragment) => trimmed.includes(fragment));
}

export interface EnvStatus {
  configured: boolean;
  missingEnv: Array<"DATABASE_URL" | "QDRANT_URL" | "QDRANT_API_KEY">;
  hasDatabaseUrl: boolean;
  hasQdrantUrl: boolean;
  hasQdrantApiKey: boolean;
}

export function getEnvStatus(): EnvStatus {
  const hasDatabaseUrl = isConfiguredValue(process.env.DATABASE_URL);
  const hasQdrantUrl = isConfiguredValue(process.env.QDRANT_URL);
  const hasQdrantApiKey = isConfiguredValue(process.env.QDRANT_API_KEY);

  const missingEnv: Array<"DATABASE_URL" | "QDRANT_URL" | "QDRANT_API_KEY"> = [];
  if (!hasDatabaseUrl) missingEnv.push("DATABASE_URL");
  if (!hasQdrantUrl) missingEnv.push("QDRANT_URL");
  if (!hasQdrantApiKey) missingEnv.push("QDRANT_API_KEY");

  return {
    configured: missingEnv.length === 0,
    missingEnv,
    hasDatabaseUrl,
    hasQdrantUrl,
    hasQdrantApiKey,
  };
}

export function getRequiredDatabaseUrl(): string {
  const url = process.env.DATABASE_URL?.trim();
  if (!isConfiguredValue(url)) {
    throw new Error(
      "DATABASE_URL belum dikonfigurasi di .env.local. Isi connection string Neon PostgreSQL terlebih dahulu."
    );
  }
  return url!;
}

export function getRequiredQdrantConfig(): { url: string; apiKey: string } {
  const url = process.env.QDRANT_URL?.trim();
  const apiKey = process.env.QDRANT_API_KEY?.trim();

  if (!isConfiguredValue(url) || !isConfiguredValue(apiKey)) {
    throw new Error(
      "QDRANT_URL atau QDRANT_API_KEY belum dikonfigurasi di .env.local. Isi kredensial Qdrant Cloud terlebih dahulu."
    );
  }

  return { url: url!, apiKey: apiKey! };
}

export function getDenseScoreThreshold(): number {
  const raw = process.env.QDRANT_DENSE_SCORE_THRESHOLD?.trim();
  if (!raw) return 0.72;
  const parsed = Number(raw);
  if (Number.isFinite(parsed) && parsed >= 0 && parsed <= 1) {
    return parsed;
  }
  return 0.72;
}
