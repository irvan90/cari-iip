import { getDb } from "@/db";
import { documents, folders, orgUnits, projects, rateLimits } from "@/db/schema";
import { chunkDocument } from "@/lib/chunker";
import {
  formatVisibilitySummary,
  resolveSharedUnitIds,
} from "@/lib/org-access";
import { recreateCollection, upsertDocumentChunks } from "@/lib/qdrant";
import {
  SEED_DOCUMENTS,
  SEED_ORG_UNITS,
  SEED_PROJECTS,
} from "@/lib/seed-data";
import type {
  DocumentRecord,
  FolderRecord,
  OrgUnitRecord,
  ProjectRecord,
} from "@/lib/types";

export interface ResetSandboxResult {
  orgUnits: OrgUnitRecord[];
  projects: ProjectRecord[];
  folders: FolderRecord[];
  documents: DocumentRecord[];
  totalChunksIndexed: number;
}

/**
 * Mengembalikan database Neon PostgreSQL & collection Qdrant `cari_iip_chunks`
 * ke struktur organisasi 6 level (15 org unit), 9 space/project, dan 23 dokumen enterprise awal.
 */
export async function resetSandboxData(): Promise<ResetSandboxResult> {
  const db = getDb();

  // 1. Bersihkan tabel di PostgreSQL sesuai urutan dependensi FK
  await db.delete(documents);
  await db.delete(folders);
  await db.delete(projects);
  await db.delete(orgUnits);
  await db.delete(rateLimits);

  // 2. Insert 15 unit organisasi (6 level)
  const now = new Date();
  await db.insert(orgUnits).values(
    SEED_ORG_UNITS.map((unit, index) => ({
      id: unit.id,
      parentId: unit.parentId,
      code: unit.code,
      name: unit.name,
      level: unit.level,
      path: unit.path,
      sortOrder: unit.sortOrder,
      createdAt: new Date(now.getTime() + index * 100),
    }))
  );

  const orgUnitRecords: OrgUnitRecord[] = SEED_ORG_UNITS.map((unit, index) => ({
    ...unit,
    createdAt: new Date(now.getTime() + index * 100).toISOString(),
  }));
  const orgUnitMap = new Map(orgUnitRecords.map((u) => [u.id, u]));

  // 3. Insert 9 project / space
  await db.insert(projects).values(
    SEED_PROJECTS.map((proj, index) => ({
      id: proj.id,
      orgUnitId: proj.orgUnitId,
      name: proj.name,
      description: proj.description,
      color: proj.color,
      createdAt: new Date(now.getTime() + index * 1000),
    }))
  );

  // 4. Recreate Qdrant collection + payload indexes (termasuk allowedUnitIds, ownerUnitId, visibilityLevel)
  await recreateCollection();

  const projectMap = new Map(SEED_PROJECTS.map((p) => [p.id, p]));
  let totalChunksIndexed = 0;

  // 5. Insert 23 dokumen; hanya yang status = "published" yang dikirim ke Qdrant
  const insertedDocs: DocumentRecord[] = [];
  for (let i = 0; i < SEED_DOCUMENTS.length; i++) {
    const doc = SEED_DOCUMENTS[i];
    const project = projectMap.get(doc.projectId);
    const ownerUnit = orgUnitMap.get(doc.ownerUnitId);
    const sharedUnitIds = resolveSharedUnitIds({
      orgUnits: orgUnitRecords,
      ownerUnitId: doc.ownerUnitId,
      visibilityLevel: doc.visibilityLevel,
      targetUnitIds: doc.targetUnitIds,
    });
    const visibilityLabel = formatVisibilitySummary(
      {
        ownerUnitId: doc.ownerUnitId,
        visibilityLevel: doc.visibilityLevel,
        sharedUnitIds,
      },
      orgUnitRecords
    );

    let chunkCount = 0;
    const updatedAt = new Date(
      now.getTime() - (SEED_DOCUMENTS.length - i) * 60_000
    );
    const isPublished = doc.status === "published";
    const approvalStatus = isPublished ? "approved" : "not_required";
    const publishedBy = isPublished ? doc.author : null;
    const publishedAt = isPublished ? updatedAt : null;

    if (isPublished && project && ownerUnit) {
      const chunks = chunkDocument({
        projectName: project.name,
        docTitle: doc.title,
        docFormat: doc.format,
        content: doc.content,
        ownerUnitName: ownerUnit.name,
        visibilityLabel,
      });

      chunkCount = await upsertDocumentChunks({
        docId: doc.id,
        projectId: project.id,
        projectName: project.name,
        ownerUnitId: ownerUnit.id,
        ownerUnitName: ownerUnit.name,
        visibilityLevel: doc.visibilityLevel,
        allowedUnitIds: sharedUnitIds,
        docTitle: doc.title,
        docFormat: doc.format,
        chunks,
      });
      totalChunksIndexed += chunkCount;
    }

    await db.insert(documents).values({
      id: doc.id,
      projectId: doc.projectId,
      folderId: null,
      ownerUnitId: doc.ownerUnitId,
      visibilityLevel: doc.visibilityLevel,
      sharedUnitIds,
      approvalStatus,
      publishedBy,
      publishedAt,
      title: doc.title,
      format: doc.format,
      status: doc.status,
      author: doc.author,
      content: doc.content,
      chunkCount,
      updatedAt,
    });

    insertedDocs.push({
      id: doc.id,
      projectId: doc.projectId,
      folderId: null,
      ownerUnitId: doc.ownerUnitId,
      visibilityLevel: doc.visibilityLevel,
      sharedUnitIds,
      approvalStatus,
      publishedBy,
      publishedAt: publishedAt ? publishedAt.toISOString() : null,
      title: doc.title,
      format: doc.format,
      status: doc.status,
      author: doc.author,
      content: doc.content,
      chunkCount,
      updatedAt: updatedAt.toISOString(),
    });
  }

  return {
    orgUnits: orgUnitRecords,
    projects: SEED_PROJECTS.map((p, idx) => ({
      ...p,
      createdAt: new Date(now.getTime() + idx * 1000).toISOString(),
    })),
    folders: [],
    documents: insertedDocs,
    totalChunksIndexed,
  };
}
