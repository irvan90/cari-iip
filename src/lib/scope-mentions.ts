import { buildFolderPathMap } from "@/lib/folder-tree";
import { getDescendantUnitIds, ORG_LEVEL_SHORT } from "@/lib/org-access";
import type {
  ChatScopeOverride,
  DocumentFormat,
  DocumentRecord,
  FolderRecord,
  OrgUnitRecord,
  ProjectRecord,
  ScopeMentionKind,
  ScopeMentionTarget,
} from "@/lib/types";

export interface ActiveAtMention {
  start: number;
  end: number;
  query: string;
}

const KIND_PRIORITY: Record<ScopeMentionKind, number> = {
  project: 0,
  org_unit: 1,
  folder: 2,
  document: 3,
};

const KIND_ORDER: ScopeMentionKind[] = ["project", "org_unit", "folder", "document"];

const MAX_AT_QUERY_LENGTH = 40;

function formatFormatSearchTerms(format: DocumentFormat): string {
  if (format === "postman") return "api json";
  if (format === "markdown") return "md";
  return "pdf";
}

/**
 * Mengembalikan ID folder target beserta seluruh subfolder turunannya (aman terhadap siklus).
 */
export function getDescendantFolderIds(
  folders: FolderRecord[],
  folderId: string
): string[] {
  const exists = folders.some((f) => f.id === folderId);
  if (!exists) return [];

  const childrenByParent = new Map<string, string[]>();
  for (const folder of folders) {
    if (!folder.parentId) continue;
    const list = childrenByParent.get(folder.parentId) ?? [];
    list.push(folder.id);
    childrenByParent.set(folder.parentId, list);
  }

  const result: string[] = [];
  const visited = new Set<string>();
  const queue: string[] = [folderId];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current)) continue;
    visited.add(current);
    result.push(current);

    for (const childId of childrenByParent.get(current) ?? []) {
      if (!visited.has(childId)) {
        queue.push(childId);
      }
    }
  }

  return result;
}

/**
 * Membangun daftar target mention `@scope` dari seluruh dokumen `published` yang terotorisasi.
 * Dokumen `draft` dan kandidat tanpa dokumen `published` otomatis dilewati.
 */
export function buildScopeMentionTargets(params: {
  orgUnits: OrgUnitRecord[];
  projects: ProjectRecord[];
  folders: FolderRecord[];
  documents: DocumentRecord[];
}): ScopeMentionTarget[] {
  const publishedDocs = params.documents.filter((d) => d.status === "published");
  if (publishedDocs.length === 0) return [];

  const unitMap = new Map(params.orgUnits.map((u) => [u.id, u]));
  const projectMap = new Map(params.projects.map((p) => [p.id, p]));
  const folderPathMap = buildFolderPathMap(params.folders);

  const targets: ScopeMentionTarget[] = [];

  for (const project of params.projects) {
    const docIds = publishedDocs
      .filter((d) => d.projectId === project.id)
      .map((d) => d.id);
    if (docIds.length === 0) continue;

    const ownerUnit = unitMap.get(project.orgUnitId);
    const subtitle = ownerUnit ? `Space · ${ownerUnit.name}` : "Space";
    const searchText = [
      project.name,
      project.description,
      ownerUnit?.name ?? "",
      ownerUnit?.code ?? "",
      "project space",
    ]
      .join(" ")
      .toLowerCase();

    targets.push({
      key: `project:${project.id}`,
      kind: "project",
      id: project.id,
      label: project.name,
      subtitle,
      searchText,
      docIds,
    });
  }

  for (const unit of params.orgUnits) {
    const descendantSet = new Set(getDescendantUnitIds(params.orgUnits, unit.id));
    const docIds = publishedDocs
      .filter((d) => descendantSet.has(d.ownerUnitId))
      .map((d) => d.id);
    if (docIds.length === 0) continue;

    const levelShort = ORG_LEVEL_SHORT[unit.level];
    const subtitle = `${levelShort} · ${unit.code}`;
    const searchText = [unit.name, unit.code, unit.level, levelShort, "unit"]
      .join(" ")
      .toLowerCase();

    targets.push({
      key: `unit:${unit.id}`,
      kind: "org_unit",
      id: unit.id,
      label: unit.name,
      subtitle,
      searchText,
      docIds,
    });
  }

  for (const folder of params.folders) {
    const subtreeSet = new Set(getDescendantFolderIds(params.folders, folder.id));
    const docIds = publishedDocs
      .filter(
        (d) =>
          d.projectId === folder.projectId &&
          d.folderId !== null &&
          subtreeSet.has(d.folderId)
      )
      .map((d) => d.id);
    if (docIds.length === 0) continue;

    const projectName = projectMap.get(folder.projectId)?.name ?? "Space";
    const folderPath = folderPathMap.get(folder.id) ?? folder.name;
    const subtitle = `${projectName} / ${folderPath}`;
    const searchText = [folder.name, folderPath, projectName, "folder"]
      .join(" ")
      .toLowerCase();

    targets.push({
      key: `folder:${folder.id}`,
      kind: "folder",
      id: folder.id,
      label: folder.name,
      subtitle,
      searchText,
      docIds,
    });
  }

  for (const doc of publishedDocs) {
    const projectName = projectMap.get(doc.projectId)?.name ?? "Space";
    const folderPath = doc.folderId ? folderPathMap.get(doc.folderId) ?? "" : "";
    const ownerUnitName = unitMap.get(doc.ownerUnitId)?.name ?? "";
    const pathPart = folderPath ? `${projectName} / ${folderPath}` : projectName;
    const subtitle = ownerUnitName ? `${pathPart} · ${ownerUnitName}` : pathPart;

    const searchText = [
      doc.title,
      projectName,
      folderPath,
      ownerUnitName,
      doc.format,
      formatFormatSearchTerms(doc.format),
    ]
      .join(" ")
      .toLowerCase();

    targets.push({
      key: `doc:${doc.id}`,
      kind: "document",
      id: doc.id,
      label: doc.title,
      subtitle,
      searchText,
      docIds: [doc.id],
      docFormat: doc.format,
    });
  }

  return targets;
}

/**
 * Mendeteksi token `@...` aktif tepat sebelum posisi kursor.
 * Hanya aktif di awal teks atau setelah whitespace / `(` / `[` agar tidak memicu di alamat email.
 */
export function detectActiveAtMention(
  text: string,
  caretIndex: number
): ActiveAtMention | null {
  const caret = Math.max(0, Math.min(caretIndex, text.length));
  const beforeCaret = text.slice(0, caret);
  const atIndex = beforeCaret.lastIndexOf("@");
  if (atIndex === -1) return null;

  if (atIndex > 0) {
    const prevChar = beforeCaret[atIndex - 1];
    if (!/[\s(\[]/.test(prevChar)) {
      return null;
    }
  }

  const query = beforeCaret.slice(atIndex + 1);
  if (
    query.includes("\n") ||
    query.includes("\r") ||
    query.includes("@") ||
    query.length > MAX_AT_QUERY_LENGTH ||
    /^\s/.test(query)
  ) {
    return null;
  }

  return {
    start: atIndex,
    end: caret,
    query,
  };
}

function getMatchRank(
  target: ScopeMentionTarget,
  qLower: string,
  tokens: string[]
): number {
  const labelLower = target.label.toLowerCase();
  if (labelLower === qLower) return 0;
  if (labelLower.startsWith(qLower)) return 1;
  if (labelLower.includes(qLower)) return 2;
  if (tokens.every((tok) => labelLower.includes(tok))) return 3;
  return 4;
}

/**
 * Menyaring dan mengurutkan kandidat `@scope`.
 * Saat query kosong, mengembalikan kombinasi berimbang dari seluruh kategori agar langsung terlihat.
 */
export function filterScopeMentionTargets(
  targets: ScopeMentionTarget[],
  query: string,
  excludeKeys: ReadonlySet<string> = new Set(),
  limit = 16
): ScopeMentionTarget[] {
  const available = targets.filter((t) => !excludeKeys.has(t.key));
  if (limit <= 0 || available.length === 0) return [];

  const trimmed = query.trim().toLowerCase();
  if (!trimmed) {
    const selected: ScopeMentionTarget[] = [];
    const selectedKeys = new Set<string>();
    const perKindCap = Math.max(1, Math.floor(limit / KIND_ORDER.length));

    for (const kind of KIND_ORDER) {
      const ofKind = available
        .filter((t) => t.kind === kind)
        .slice(0, perKindCap);
      for (const item of ofKind) {
        selected.push(item);
        selectedKeys.add(item.key);
      }
    }

    if (selected.length < limit) {
      for (const kind of KIND_ORDER) {
        for (const item of available) {
          if (selected.length >= limit) break;
          if (item.kind === kind && !selectedKeys.has(item.key)) {
            selected.push(item);
            selectedKeys.add(item.key);
          }
        }
      }
    }

    return selected.slice(0, limit);
  }

  const tokens = trimmed.split(/\s+/).filter(Boolean);
  const matched = available.filter((t) =>
    tokens.every((tok) => t.searchText.includes(tok))
  );

  matched.sort((a, b) => {
    const rankDiff =
      getMatchRank(a, trimmed, tokens) - getMatchRank(b, trimmed, tokens);
    if (rankDiff !== 0) return rankDiff;

    const kindDiff = KIND_PRIORITY[a.kind] - KIND_PRIORITY[b.kind];
    if (kindDiff !== 0) return kindDiff;

    return a.label.localeCompare(b.label, "id-ID");
  });

  return matched.slice(0, limit);
}

/**
 * Mengganti atau membersihkan token `@query` saat pengguna memilih target scope.
 * - Awal kalimat: token `@query` dihapus bersih dan dipindahkan menjadi chip fokus.
 * - Tengah kalimat: token `@query` diganti nama target agar kalimat tetap utuh.
 */
export function applyScopeMentionSelection(
  text: string,
  match: ActiveAtMention,
  target: ScopeMentionTarget
): { nextText: string; nextCaret: number } {
  const before = text.slice(0, match.start);
  const after = text.slice(match.end);

  if (before.trim() === "") {
    const afterClean = after.replace(/^\s+/, "");
    return {
      nextText: afterClean,
      nextCaret: 0,
    };
  }

  const needsTrailingSpace = after.length === 0 || !/^[\s.,!?;:)\]]/.test(after);
  const inserted = needsTrailingSpace ? `${target.label} ` : target.label;

  return {
    nextText: before + inserted + after,
    nextCaret: before.length + inserted.length,
  };
}

/**
 * Menggabungkan `docIds` secara unik dari seluruh chip `@scope` aktif.
 */
export function resolveChatScopeOverride(
  selectedMentions: ScopeMentionTarget[]
): ChatScopeOverride | null {
  if (selectedMentions.length === 0) return null;

  const docIdSet = new Set<string>();
  const mentions = selectedMentions.map((m) => {
    for (const id of m.docIds) {
      docIdSet.add(id);
    }
    return {
      key: m.key,
      kind: m.kind,
      id: m.id,
      label: m.label,
      docCount: m.docIds.length,
    };
  });

  return {
    mentions,
    docIds: Array.from(docIdSet),
  };
}
