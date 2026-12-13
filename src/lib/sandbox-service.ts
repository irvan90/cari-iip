import { getDb } from "@/db";
import { documents, folders, projects, rateLimits } from "@/db/schema";
import { chunkDocument } from "@/lib/chunker";
import { recreateCollection, upsertDocumentChunks } from "@/lib/qdrant";
import { SEED_DOCUMENTS, SEED_PROJECTS } from "@/lib/seed-data";
import type { DocumentRecord, FolderRecord, ProjectRecord } from "@/lib/types";

export interface ResetSandboxResult {
  projects: ProjectRecord[];
  folders: FolderRecord[];
  documents: DocumentRecord[];
  totalChunksIndexed: number;
}

/**
 * Mengembalikan database Neon PostgreSQL & collection Qdrant `cari_iip_chunks`
 * ke 4 project aplikasi (AHLI, DADU, PortalKu, ForumKu) dan 14 dokumen dummy awal.
 */
export async function resetSandboxData(): Promise<ResetSandboxResult> {
  const db = getDb();

  // 1. Bersihkan tabel di PostgreSQL
  await db.delete(documents);
  await db.delete(folders);
  await db.delete(projects);
  await db.delete(rateLimits);

  // 2. Insert 3 project awal
  const now = new Date();
  await db.insert(projects).values(
    SEED_PROJECTS.map((proj, index) => ({
      id: proj.id,
      name: proj.name,
      description: proj.description,
      color: proj.color,
      createdAt: new Date(now.getTime() + index * 1000),
    }))
  );

  // 3. Recreate Qdrant collection + payload indexes (docId, projectId, status)
  await recreateCollection();

  const projectMap = new Map(SEED_PROJECTS.map((p) => [p.id, p]));
  let totalChunksIndexed = 0;

  // 4. Insert 6 dokumen dummy; hanya yang status = "published" yang dikirim ke Qdrant
  const insertedDocs: DocumentRecord[] = [];
  for (let i = 0; i < SEED_DOCUMENTS.length; i++) {
    const doc = SEED_DOCUMENTS[i];
    const project = projectMap.get(doc.projectId);
    let chunkCount = 0;

    if (doc.status === "published" && project) {
      const chunks = chunkDocument({
        projectName: project.name,
        docTitle: doc.title,
        docFormat: doc.format,
        content: doc.content,
      });

      chunkCount = await upsertDocumentChunks({
        docId: doc.id,
        projectId: project.id,
        projectName: project.name,
        docTitle: doc.title,
        docFormat: doc.format,
        chunks,
      });
      totalChunksIndexed += chunkCount;
    }

    const updatedAt = new Date(now.getTime() - (SEED_DOCUMENTS.length - i) * 60_000);
    await db.insert(documents).values({
      id: doc.id,
      projectId: doc.projectId,
      folderId: null,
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
    projects: SEED_PROJECTS.map((p, idx) => ({
      ...p,
      createdAt: new Date(now.getTime() + idx * 1000).toISOString(),
    })),
    folders: [],
    documents: insertedDocs,
    totalChunksIndexed,
  };
}
