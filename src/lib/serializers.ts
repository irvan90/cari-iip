import type { documents, folders, orgUnits, projects } from "@/db/schema";
import type {
  ApprovalStatus,
  DocumentFormat,
  DocumentRecord,
  DocumentStatus,
  FolderRecord,
  OrgUnitLevel,
  OrgUnitRecord,
  ProjectColor,
  ProjectRecord,
  VisibilityLevel,
} from "@/lib/types";

type OrgUnitRow = typeof orgUnits.$inferSelect;
type ProjectRow = typeof projects.$inferSelect;
type FolderRow = typeof folders.$inferSelect;
type DocumentRow = typeof documents.$inferSelect;

export function serializeOrgUnit(row: OrgUnitRow): OrgUnitRecord {
  return {
    id: row.id,
    parentId: row.parentId ?? null,
    code: row.code,
    name: row.name,
    level: (row.level as OrgUnitLevel) ?? "team",
    path: row.path,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt.toISOString(),
  };
}

export function serializeProject(row: ProjectRow): ProjectRecord {
  return {
    id: row.id,
    orgUnitId: row.orgUnitId,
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
    ownerUnitId: row.ownerUnitId,
    visibilityLevel: (row.visibilityLevel as VisibilityLevel) ?? "team",
    sharedUnitIds: Array.isArray(row.sharedUnitIds) ? row.sharedUnitIds : [],
    approvalStatus: (row.approvalStatus as ApprovalStatus) ?? "approved",
    publishedBy: row.publishedBy ?? null,
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    title: row.title,
    format: (row.format as DocumentFormat) ?? "markdown",
    status: (row.status as DocumentStatus) ?? "draft",
    author: row.author,
    content: row.content,
    chunkCount: row.chunkCount,
    updatedAt: row.updatedAt.toISOString(),
  };
}
