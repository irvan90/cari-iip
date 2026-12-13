import crypto from "node:crypto";
import { QdrantClient } from "@qdrant/js-client-rest";
import { getDenseScoreThreshold, getRequiredQdrantConfig } from "@/lib/env";
import type {
  DocumentChunk,
  DocumentFormat,
  QdrantAppliedFilter,
  QdrantQuerySpec,
  SearchResponse,
  SearchResultItem,
  VisibilityLevel,
} from "@/lib/types";

/**
 * Modul abstraksi tunggal untuk Qdrant (Bagian 7.3 PRD — On-Premise Portability).
 *
 * Catatan migrasi On-Premise:
 * Saat berpindah dari Qdrant Cloud ke server internal (Docker/Kubernetes):
 * 1. Struktur collection (`cari_iip_chunks`), named vectors (`dense` + `bm25`),
 *    payload indexes (`docId`, `projectId`, `status`), payload filter, dan strategi
 *    `prefetch` + `fusion: "rrf"` TIDAK PERLU DIUBAH.
 * 2. Satu-satunya penyesuaian adalah mengganti objek Cloud Inference `{ text, model }`
 *    pada `upsertDocumentChunks()` dan `hybridSearch()` dengan pemanggilan service
 *    embedding lokal internal (misalnya FastEmbed / Ollama untuk multilingual-e5 dan BM25).
 */

export const COLLECTION_NAME = "cari_iip_chunks";
export const DENSE_MODEL = "intfloat/multilingual-e5-small";
export const SPARSE_MODEL = "qdrant/bm25";
export const DENSE_VECTOR_SIZE = 384;
const PREFETCH_LIMIT = 15;

let cachedClient: QdrantClient | null = null;
let cachedConfigKey: string | null = null;

export function getQdrantClient(): QdrantClient {
  const { url, apiKey } = getRequiredQdrantConfig();
  const key = `${url}::${apiKey}`;
  if (cachedClient && cachedConfigKey === key) {
    return cachedClient;
  }

  cachedClient = new QdrantClient({ url, apiKey });
  cachedConfigKey = key;
  return cachedClient;
}

export async function ensureCollection(): Promise<void> {
  const client = getQdrantClient();
  const { exists } = await client.collectionExists(COLLECTION_NAME);

  if (!exists) {
    await client.createCollection(COLLECTION_NAME, {
      vectors: {
        dense: {
          size: DENSE_VECTOR_SIZE,
          distance: "Cosine",
        },
      },
      sparse_vectors: {
        bm25: {
          modifier: "idf",
        },
      },
    });
  }

  // Pastikan payload indexes tipe keyword tersedia untuk dynamic scope & enterprise permission filtering
  const indexFields = [
    "docId",
    "projectId",
    "status",
    "ownerUnitId",
    "visibilityLevel",
    "allowedUnitIds",
  ] as const;
  for (const fieldName of indexFields) {
    await client.createPayloadIndex(COLLECTION_NAME, {
      field_name: fieldName,
      field_schema: "keyword",
      wait: true,
    });
  }
}

export async function recreateCollection(): Promise<void> {
  const client = getQdrantClient();
  const { exists } = await client.collectionExists(COLLECTION_NAME);
  if (exists) {
    await client.deleteCollection(COLLECTION_NAME);
  }
  await ensureCollection();
}

export async function checkQdrantHealth(): Promise<boolean> {
  const client = getQdrantClient();
  const { exists } = await client.collectionExists(COLLECTION_NAME);
  return exists;
}

export async function deleteDocumentPoints(docId: string): Promise<void> {
  const client = getQdrantClient();
  const { exists } = await client.collectionExists(COLLECTION_NAME);
  if (!exists) return;

  await client.delete(COLLECTION_NAME, {
    wait: true,
    filter: {
      must: [
        {
          key: "docId",
          match: { value: docId },
        },
      ],
    },
  });
}

export interface UpsertDocumentParams {
  docId: string;
  projectId: string;
  projectName: string;
  ownerUnitId: string;
  ownerUnitName: string;
  visibilityLevel: VisibilityLevel;
  allowedUnitIds: string[];
  docTitle: string;
  docFormat: DocumentFormat;
  chunks: DocumentChunk[];
}

export async function upsertDocumentChunks(
  params: UpsertDocumentParams
): Promise<number> {
  if (params.chunks.length === 0) {
    return 0;
  }

  await ensureCollection();
  const client = getQdrantClient();

  const points = params.chunks.map((chunk) => ({
    id: crypto.randomUUID(),
    vector: {
      dense: {
        text: chunk.contextualText,
        model: DENSE_MODEL,
      },
      bm25: {
        text: chunk.contextualText,
        model: SPARSE_MODEL,
      },
    },
    payload: {
      docId: params.docId,
      chunkIndex: chunk.chunkIndex,
      projectId: params.projectId,
      projectName: params.projectName,
      ownerUnitId: params.ownerUnitId,
      ownerUnitName: params.ownerUnitName,
      visibilityLevel: params.visibilityLevel,
      allowedUnitIds: params.allowedUnitIds,
      docTitle: params.docTitle,
      docFormat: params.docFormat,
      sectionTitle: chunk.sectionTitle,
      status: "published",
      rawContent: chunk.rawContent,
      contextHeader: chunk.contextHeader,
    },
  }));

  await client.upsert(COLLECTION_NAME, {
    wait: true,
    points,
  });

  return points.length;
}

export interface HybridSearchParams {
  query: string;
  selectedDocIds: string[];
  allowedScopeUnitIds?: string[] | null;
  limit?: number;
}

export async function hybridSearch(
  params: HybridSearchParams
): Promise<SearchResponse> {
  const limit = Math.min(Math.max(params.limit ?? 5, 1), 10);

  if (
    params.selectedDocIds.length === 0 ||
    (Array.isArray(params.allowedScopeUnitIds) &&
      params.allowedScopeUnitIds.length === 0)
  ) {
    return {
      results: [],
      latencyMs: 0,
      emptyScope: true,
      appliedFilter: null,
      querySpec: null,
    };
  }

  const client = getQdrantClient();
  const denseScoreThreshold = getDenseScoreThreshold();

  const mustFilters: QdrantAppliedFilter["must"] = [
    { key: "status", match: { value: "published" } },
    { key: "docId", match: { any: params.selectedDocIds } },
  ];

  if (Array.isArray(params.allowedScopeUnitIds)) {
    mustFilters.push({
      key: "allowedUnitIds",
      match: { any: params.allowedScopeUnitIds },
    });
  }

  const appliedFilter: QdrantAppliedFilter = {
    must: mustFilters,
  };

  const querySpec: QdrantQuerySpec = {
    collection: COLLECTION_NAME,
    fusion: "rrf",
    denseModel: DENSE_MODEL,
    sparseModel: SPARSE_MODEL,
    denseScoreThreshold,
    prefetchLimit: PREFETCH_LIMIT,
    finalLimit: limit,
    appliedFilter,
  };

  const start = performance.now();
  const response = await client.query(COLLECTION_NAME, {
    prefetch: [
      {
        query: {
          text: params.query,
          model: DENSE_MODEL,
        },
        using: "dense",
        score_threshold: denseScoreThreshold,
        filter: appliedFilter,
        limit: PREFETCH_LIMIT,
      },
      {
        query: {
          text: params.query,
          model: SPARSE_MODEL,
        },
        using: "bm25",
        filter: appliedFilter,
        limit: PREFETCH_LIMIT,
      },
    ],
    query: {
      fusion: "rrf",
    },
    limit,
    with_payload: true,
  });
  const latencyMs = Math.max(1, Math.round(performance.now() - start));

  const results: SearchResultItem[] = response.points.map((point, index) => {
    const payload = (point.payload ?? {}) as Record<string, unknown>;
    return {
      rank: index + 1,
      pointId: String(point.id),
      score: typeof point.score === "number" ? point.score : 0,
      docId: String(payload.docId ?? ""),
      chunkIndex: Number(payload.chunkIndex ?? 0),
      projectId: String(payload.projectId ?? ""),
      projectName: String(payload.projectName ?? ""),
      ownerUnitId: String(payload.ownerUnitId ?? ""),
      ownerUnitName: String(payload.ownerUnitName ?? ""),
      visibilityLevel: (payload.visibilityLevel as VisibilityLevel) ?? "team",
      sharedUnitIds: Array.isArray(payload.allowedUnitIds)
        ? payload.allowedUnitIds.map(String)
        : [],
      docTitle: String(payload.docTitle ?? ""),
      docFormat: (payload.docFormat as DocumentFormat) ?? "markdown",
      sectionTitle: String(payload.sectionTitle ?? "Bagian Dokumen"),
      rawContent: String(payload.rawContent ?? ""),
      contextHeader: String(payload.contextHeader ?? ""),
    };
  });

  return {
    results,
    latencyMs,
    emptyScope: false,
    appliedFilter,
    querySpec,
  };
}
