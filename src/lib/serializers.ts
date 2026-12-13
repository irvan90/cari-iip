import type { documents, projects } from "@/db/schema";
import type {
  DocumentFormat,
  DocumentRecord,
  DocumentStatus,
  ProjectColor,
  ProjectRecord,
} from "@/lib/types";

type ProjectRow = typeof projects.$inferSelect;
type DocumentRow = typeof documents.$inferSelect;

export function serializeProject(row: ProjectRow): ProjectRecord {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    color: (row.color as ProjectColor) ?? "primary",
    createdAt: row.createdAt.toISOString(),
  };
}

export function serializeDocument(row: DocumentRow): DocumentRecord {
  return {
    id: row.id,
    projectId: row.projectId,
    title: row.title,
    format: (row.format as DocumentFormat) ?? "markdown",
    status: (row.status as DocumentStatus) ?? "draft",
    author: row.author,
    content: row.content,
    chunkCount: row.chunkCount,
    updatedAt: row.updatedAt.toISOString(),
  };
}
