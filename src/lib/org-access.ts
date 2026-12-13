import type {
  DemoPersona,
  OrgUnitLevel,
  OrgUnitRecord,
  VisibilityLevel,
} from "@/lib/types";

export const ORG_LEVEL_ORDER: OrgUnitLevel[] = [
  "company",
  "group",
  "division",
  "sub_division",
  "bureau",
  "team",
];

export const ORG_LEVEL_LABEL: Record<OrgUnitLevel, string> = {
  company: "Company",
  group: "Group",
  division: "Division",
  sub_division: "Sub-Division",
  bureau: "Bureau",
  team: "Team",
};

export const ORG_LEVEL_SHORT: Record<OrgUnitLevel, string> = {
  company: "CMP",
  group: "GRP",
  division: "DIV",
  sub_division: "SUB",
  bureau: "BUR",
  team: "TIM",
};

export const VISIBILITY_LEVEL_LABEL: Record<VisibilityLevel, string> = {
  company: "Company",
  group: "Group",
  division: "Division",
  sub_division: "Sub-Division",
  bureau: "Bureau",
  team: "Team",
  targeted: "Targeted",
};

function buildUnitMap(orgUnits: OrgUnitRecord[]): Map<string, OrgUnitRecord> {
  return new Map(orgUnits.map((unit) => [unit.id, unit]));
}

/**
 * Mengembalikan daftar ID unit dari root Company hingga unit target (berurutan atas ke bawah).
 */
export function getAncestorUnitIds(
  orgUnits: OrgUnitRecord[],
  unitId: string
): string[] {
  const unitMap = buildUnitMap(orgUnits);
  const chain: string[] = [];
  const visited = new Set<string>();
  let cursor: string | null = unitId;

  while (cursor && !visited.has(cursor)) {
    visited.add(cursor);
    const unit = unitMap.get(cursor);
    if (!unit) break;
    chain.unshift(unit.id);
    cursor = unit.parentId ?? null;
  }

  return chain;
}

/**
 * Mengembalikan jejak breadcrumb lengkap OrgUnitRecord dari Company sampai unit target.
 */
export function getUnitBreadcrumb(
  orgUnits: OrgUnitRecord[],
  unitId: string
): OrgUnitRecord[] {
  const unitMap = buildUnitMap(orgUnits);
  return getAncestorUnitIds(orgUnits, unitId)
    .map((id) => unitMap.get(id))
    .filter((unit): unit is OrgUnitRecord => Boolean(unit));
}

/**
 * Mengembalikan ID unit target beserta seluruh unit turunan di bawahnya.
 */
export function getDescendantUnitIds(
  orgUnits: OrgUnitRecord[],
  unitId: string
): string[] {
  const unitMap = buildUnitMap(orgUnits);
  if (!unitMap.has(unitId)) return [];

  const childrenByParent = new Map<string, string[]>();
  for (const unit of orgUnits) {
    if (!unit.parentId) continue;
    const list = childrenByParent.get(unit.parentId) ?? [];
    list.push(unit.id);
    childrenByParent.set(unit.parentId, list);
  }

  const result: string[] = [];
  const visited = new Set<string>();
  const queue: string[] = [unitId];

  while (queue.length > 0) {
    const current = queue.shift()!;
    if (visited.has(current)) continue;
    visited.add(current);
    result.push(current);

    const children = childrenByParent.get(current) ?? [];
    for (const childId of children) {
      if (!visited.has(childId)) {
        queue.push(childId);
      }
    }
  }

  return result;
}

/**
 * Mengembalikan daftar level hierarki yang tersedia untuk ownerUnitId
 * (dari level unit pemilik naik sampai Company), urut dari sempit ke luas.
 */
export function getAvailableHierarchyLevels(
  orgUnits: OrgUnitRecord[],
  ownerUnitId: string
): Array<{ level: OrgUnitLevel; unit: OrgUnitRecord }> {
  const breadcrumb = getUnitBreadcrumb(orgUnits, ownerUnitId);
  return [...breadcrumb]
    .reverse()
    .map((unit) => ({ level: unit.level, unit }));
}

/**
 * Menghitung `sharedUnitIds` final berdasarkan pemilik dokumen, level visibilitas,
 * serta target unit spesifik (untuk mode targeted atau kombinasi lintas cabang).
 */
export function resolveSharedUnitIds(params: {
  orgUnits: OrgUnitRecord[];
  ownerUnitId: string;
  visibilityLevel: VisibilityLevel;
  targetUnitIds?: string[];
}): string[] {
  const unitMap = buildUnitMap(params.orgUnits);
  const resolved = new Set<string>();

  if (unitMap.has(params.ownerUnitId)) {
    resolved.add(params.ownerUnitId);
  }

  if (params.visibilityLevel !== "targeted") {
    const breadcrumb = getUnitBreadcrumb(params.orgUnits, params.ownerUnitId);
    const matchingAncestor = breadcrumb.find(
      (unit) => unit.level === params.visibilityLevel
    );
    if (matchingAncestor) {
      resolved.add(matchingAncestor.id);
    }
  }

  for (const targetId of params.targetUnitIds ?? []) {
    if (unitMap.has(targetId)) {
      resolved.add(targetId);
    }
  }

  return Array.from(resolved);
}

/**
 * Mengembalikan daftar unit yang dapat dikelola penuh oleh persona.
 */
export function getManagedUnitIds(
  persona: DemoPersona,
  orgUnits: OrgUnitRecord[]
): string[] {
  if (persona.role === "super_admin") {
    return orgUnits.map((unit) => unit.id);
  }
  if (persona.role === "unit_admin") {
    return getDescendantUnitIds(orgUnits, persona.orgUnitId);
  }
  return [];
}

/**
 * Mengecek apakah persona berhak membuat project/folder/dokumen di unit tertentu.
 */
export function canManageUnit(
  persona: DemoPersona,
  targetUnitId: string,
  orgUnits: OrgUnitRecord[]
): boolean {
  if (persona.role === "super_admin") return true;
  if (persona.role !== "unit_admin") return false;
  const managed = getManagedUnitIds(persona, orgUnits);
  return managed.includes(targetUnitId);
}

/**
 * Mengecek apakah persona berhak mengedit, publish, tarik ke draft, atau menghapus dokumen.
 */
export function canManageDocument(
  persona: DemoPersona,
  doc: { ownerUnitId: string },
  orgUnits: OrgUnitRecord[]
): boolean {
  return canManageUnit(persona, doc.ownerUnitId, orgUnits);
}

/**
 * Mengecek apakah persona berhak membaca dokumen (untuk Bootstrap, Search, Chat RAG).
 */
export function canReadDocument(
  persona: DemoPersona,
  doc: { status: string; ownerUnitId: string; sharedUnitIds: string[] },
  orgUnits: OrgUnitRecord[]
): boolean {
  if (persona.role === "super_admin") {
    return true;
  }

  if (persona.role === "unit_admin") {
    const managed = getManagedUnitIds(persona, orgUnits);
    if (managed.includes(doc.ownerUnitId)) {
      return true;
    }
  }

  if (doc.status !== "published") {
    return false;
  }

  const userAncestors = new Set(getAncestorUnitIds(orgUnits, persona.orgUnitId));
  return doc.sharedUnitIds.some((unitId) => userAncestors.has(unitId));
}

/**
 * Mengembalikan daftar `allowedUnitIds` untuk filter payload Qdrant.
 * `null` menandakan Super Admin tanpa pembatasan unit (tetap memfilter `status = published`).
 */
export function getReadableQdrantUnitIds(
  persona: DemoPersona,
  orgUnits: OrgUnitRecord[]
): string[] | null {
  if (persona.role === "super_admin") {
    return null;
  }

  const unitIds = new Set<string>(
    getAncestorUnitIds(orgUnits, persona.orgUnitId)
  );
  if (persona.role === "unit_admin") {
    for (const managedId of getManagedUnitIds(persona, orgUnits)) {
      unitIds.add(managedId);
    }
  }
  return Array.from(unitIds);
}

/**
 * Menyusun ringkasan cakupan sharing dokumen yang mudah dibaca di UI tanpa em dash.
 */
export function formatVisibilitySummary(
  doc: {
    ownerUnitId: string;
    visibilityLevel: VisibilityLevel;
    sharedUnitIds: string[];
  },
  orgUnits: OrgUnitRecord[]
): string {
  const unitMap = buildUnitMap(orgUnits);
  const ownerUnit = unitMap.get(doc.ownerUnitId);

  if (doc.visibilityLevel === "company") {
    return "Company (Seluruh Perusahaan)";
  }

  if (doc.visibilityLevel === "targeted") {
    const targetNames = doc.sharedUnitIds
      .filter((id) => id !== doc.ownerUnitId)
      .map((id) => unitMap.get(id)?.name ?? id);
    if (targetNames.length === 0) {
      return ownerUnit ? `Targeted (${ownerUnit.name})` : "Targeted";
    }
    return `Targeted: ${targetNames.join(", ")}`;
  }

  const breadcrumb = getUnitBreadcrumb(orgUnits, doc.ownerUnitId);
  const scopeUnit = breadcrumb.find((u) => u.level === doc.visibilityLevel);
  const extraTargets = doc.sharedUnitIds.filter(
    (id) => id !== doc.ownerUnitId && id !== scopeUnit?.id
  );

  const baseLabel = scopeUnit
    ? `${VISIBILITY_LEVEL_LABEL[doc.visibilityLevel]} (${scopeUnit.code})`
    : VISIBILITY_LEVEL_LABEL[doc.visibilityLevel];

  if (extraTargets.length > 0) {
    const extraNames = extraTargets
      .map((id) => unitMap.get(id)?.name ?? id)
      .join(", ");
    return `${baseLabel} + ${extraNames}`;
  }

  return baseLabel;
}
