import type { documents, folders, projects } from "@/db/schema";
import type {
  DocumentFormat,
  DocumentRecord,
  DocumentStatus,
  FolderRecord,
  ProjectColor,
  ProjectRecord,
} from "@/lib/types";

type ProjectRow = typeof projects.$inferSelect;
type FolderRow = typeof folders.$inferSelect;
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

export function serializeFolder(row: FolderRow): FolderRecord {
  return {
    id: row.id,
    projectId: row.projectId,
    parentId: row.parentId ?? null,
    name: row.name,
    createdAt: row.createdAt.toISOString(),
  };
}

export function serializeDocument(row: DocumentRow): DocumentRecord {
  return {
    id: row.id,
    projectId: row.projectId,
    folderId: row.folderId ?? null,
    title: row.title,
    format: (row.format as DocumentFormat) ?? "markdown",
    status: (row.status as DocumentStatus) ?? "draft",
    author: row.author,
    content: row.content,
    chunkCount: row.chunkCount,
    updatedAt: row.updatedAt.toISOString(),
  };
}
