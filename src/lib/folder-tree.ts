import type { FolderRecord } from "@/lib/types";

export interface FolderOption {
  id: string;
  name: string;
  parentId: string | null;
  depth: number;
  path: string;
}

/**
 * Membangun daftar subfolder terurut secara hierarkis beserta kedalaman (1..3) dan path breadcrumb
 * untuk satu project.
 */
export function buildFolderOptionsForProject(
  folders: FolderRecord[],
  projectId: string
): FolderOption[] {
  const projectFolders = folders
    .filter((f) => f.projectId === projectId)
    .sort((a, b) => a.name.localeCompare(b.name, "id-ID"));

  const byParent = new Map<string | null, FolderRecord[]>();
  for (const folder of projectFolders) {
    const key = folder.parentId ?? null;
    const list = byParent.get(key) ?? [];
    list.push(folder);
    byParent.set(key, list);
  }

  const options: FolderOption[] = [];
  const visited = new Set<string>();

  const walk = (parentId: string | null, depth: number, prefix: string) => {
    const children = byParent.get(parentId) ?? [];
    for (const child of children) {
      if (visited.has(child.id)) continue;
      visited.add(child.id);
      const path = prefix ? `${prefix} / ${child.name}` : child.name;
      options.push({
        id: child.id,
        name: child.name,
        parentId: child.parentId ?? null,
        depth,
        path,
      });
      walk(child.id, depth + 1, path);
    }
  };

  walk(null, 1, "");
  return options;
}

/**
 * Membangun peta `folderId -> path` lintas seluruh project untuk tampilan badge/tabel.
 */
export function buildFolderPathMap(folders: FolderRecord[]): Map<string, string> {
  const byId = new Map(folders.map((f) => [f.id, f]));
  const pathMap = new Map<string, string>();

  for (const folder of folders) {
    const segments: string[] = [];
    let cursor: FolderRecord | undefined = folder;
    const visited = new Set<string>();
    while (cursor && !visited.has(cursor.id)) {
      visited.add(cursor.id);
      segments.unshift(cursor.name);
      cursor = cursor.parentId ? byId.get(cursor.parentId) : undefined;
    }
    pathMap.set(folder.id, segments.join(" / "));
  }

  return pathMap;
}
