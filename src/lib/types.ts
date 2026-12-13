export type DocumentFormat = "markdown" | "postman" | "pdf";
export type DocumentStatus = "draft" | "published";
export type ProjectColor = "primary" | "neutral" | "muted";
export type UserRole = "admin" | "viewer";

export interface ProjectRecord {
  id: string;
  name: string;
  description: string;
  color: ProjectColor;
  createdAt: string;
}

export interface FolderRecord {
  id: string;
  projectId: string;
  parentId: string | null;
  name: string;
  createdAt: string;
}

export interface DocumentRecord {
  id: string;
  projectId: string;
  folderId: string | null;
  title: string;
  format: DocumentFormat;
  status: DocumentStatus;
  author: string;
  content: string;
  chunkCount: number;
  updatedAt: string;
}

export interface SecretFinding {
  line: number;
  rule: string;
  label: string;
  maskedMatch: string;
}

export interface SecretScanResult {
  hasSecrets: boolean;
  findings: SecretFinding[];
}

export interface DocumentChunk {
  chunkIndex: number;
  sectionTitle: string;
  contextHeader: string;
  rawContent: string;
  contextualText: string;
}

export interface QdrantAppliedFilter {
  must: Array<
    | { key: "status"; match: { value: "published" } }
    | { key: "docId"; match: { any: string[] } }
  >;
}

export interface QdrantQuerySpec {
  collection: string;
  fusion: "rrf";
  denseModel: string;
  sparseModel: string;
  denseScoreThreshold: number;
  prefetchLimit: number;
  finalLimit: number;
  appliedFilter: QdrantAppliedFilter;
}

export interface SearchResultItem {
  rank: number;
  pointId: string;
  score: number;
  docId: string;
  chunkIndex: number;
  projectId: string;
  projectName: string;
  docTitle: string;
  docFormat: DocumentFormat;
  sectionTitle: string;
  rawContent: string;
  contextHeader: string;
}

export interface SearchResponse {
  results: SearchResultItem[];
  latencyMs: number;
  emptyScope?: boolean;
  appliedFilter: QdrantAppliedFilter | null;
  querySpec: QdrantQuerySpec | null;
}

export interface BootstrapResponse {
  configured: boolean;
  missingEnv: string[];
  projects: ProjectRecord[];
  folders: FolderRecord[];
  documents: DocumentRecord[];
  qdrantStatus: "ready" | "unconfigured" | "error";
  qdrantError?: string;
  llmConfigured: boolean;
  llmModel: string | null;
  llmMissingEnv: string[];
}

export type ChatRole = "user" | "assistant";

export interface ChatHistoryMessage {
  role: ChatRole;
  content: string;
}

export interface ChatMessageItem {
  id: string;
  role: ChatRole;
  content: string;
  createdAt: string;
  sources?: SearchResultItem[];
  querySpec?: QdrantQuerySpec | null;
  retrievalLatencyMs?: number;
  totalLatencyMs?: number;
  model?: string | null;
  isStreaming?: boolean;
  error?: string | null;
  emptyScope?: boolean;
}
