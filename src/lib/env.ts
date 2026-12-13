const PLACEHOLDER_FRAGMENTS = [
  "YOUR_USER",
  "YOUR_PASSWORD",
  "ep-your-host",
  "YOUR-CLUSTER-ID",
  "YOUR_QDRANT_API_KEY",
  "your-cluster",
  "YOUR_LLM_API_KEY",
  "your-llm-endpoint",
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

export interface LlmEnvConfig {
  configured: boolean;
  baseUrl: string | null;
  model: string | null;
  apiKey: string | null;
  temperature: number;
  maxTokens: number;
  timeoutMs: number;
  missingEnv: Array<"LLM_BASE_URL" | "LLM_MODEL">;
}

export function getLlmConfig(): LlmEnvConfig {
  const rawBaseUrl = process.env.LLM_BASE_URL?.trim();
  const rawModel = process.env.LLM_MODEL?.trim();
  const rawApiKey = process.env.LLM_API_KEY?.trim();

  const hasBaseUrl = isConfiguredValue(rawBaseUrl);
  const hasModel = isConfiguredValue(rawModel);

  const missingEnv: Array<"LLM_BASE_URL" | "LLM_MODEL"> = [];
  if (!hasBaseUrl) missingEnv.push("LLM_BASE_URL");
  if (!hasModel) missingEnv.push("LLM_MODEL");

  const parsedTemp = Number(process.env.LLM_TEMPERATURE?.trim());
  const temperature =
    Number.isFinite(parsedTemp) && parsedTemp >= 0 && parsedTemp <= 1
      ? parsedTemp
      : 0.15;

  const parsedMaxTokens = Number.parseInt(process.env.LLM_MAX_TOKENS?.trim() ?? "", 10);
  const maxTokens =
    Number.isFinite(parsedMaxTokens) && parsedMaxTokens >= 128 && parsedMaxTokens <= 8192
      ? parsedMaxTokens
      : 1024;

  const parsedTimeout = Number.parseInt(process.env.LLM_TIMEOUT_MS?.trim() ?? "", 10);
  const timeoutMs =
    Number.isFinite(parsedTimeout) && parsedTimeout >= 5000 && parsedTimeout <= 120000
      ? parsedTimeout
      : 45000;

  return {
    configured: missingEnv.length === 0,
    baseUrl: hasBaseUrl ? rawBaseUrl! : null,
    model: hasModel ? rawModel! : null,
    apiKey: isConfiguredValue(rawApiKey) ? rawApiKey! : null,
    temperature,
    maxTokens,
    timeoutMs,
    missingEnv,
  };
}
