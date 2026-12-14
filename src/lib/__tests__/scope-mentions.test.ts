import { describe, expect, it } from "vitest";
import {
  applyScopeMentionSelection,
  buildScopeMentionTargets,
  detectActiveAtMention,
  filterScopeMentionTargets,
  getDescendantFolderIds,
  resolveChatScopeOverride,
} from "@/lib/scope-mentions";
import type {
  DocumentRecord,
  FolderRecord,
  OrgUnitRecord,
  ProjectRecord,
} from "@/lib/types";

const ORG_UNITS: OrgUnitRecord[] = [
  {
    id: "org-cmp",
    parentId: null,
    code: "CMP",
    name: "PT Contoh Enterprise Digital",
    level: "company",
    path: "/CMP",
    sortOrder: 1,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "org-bur-saq",
    parentId: "org-cmp",
    code: "SAQ",
    name: "Bureau SAQ",
    level: "bureau",
    path: "/CMP/SAQ",
    sortOrder: 2,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "org-team-iip",
    parentId: "org-cmp",
    code: "IIP",
    name: "Tim IIP",
    level: "team",
    path: "/CMP/IIP",
    sortOrder: 3,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "org-team-empty",
    parentId: "org-cmp",
    code: "EMPTY",
    name: "Tim Kosong",
    level: "team",
    path: "/CMP/EMPTY",
    sortOrder: 4,
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

const PROJECTS: ProjectRecord[] = [
  {
    id: "proj-ahli",
    orgUnitId: "org-team-iip",
    name: "AHLI",
    description: "Aplikasi Layanan Internal",
    color: "primary",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "proj-saq",
    orgUnitId: "org-bur-saq",
    name: "Tata Kelola SAQ",
    description: "Kebijakan perubahan dan keamanan",
    color: "neutral",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "proj-empty",
    orgUnitId: "org-team-empty",
    name: "Space Draft Only",
    description: "Hanya berisi draft",
    color: "muted",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

const FOLDERS: FolderRecord[] = [
  {
    id: "fld-infra",
    projectId: "proj-ahli",
    parentId: null,
    name: "Infrastruktur",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "fld-prod",
    projectId: "proj-ahli",
    parentId: "fld-infra",
    name: "Production",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "fld-empty",
    projectId: "proj-ahli",
    parentId: null,
    name: "Folder Draft",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

const DOCUMENTS: DocumentRecord[] = [
  {
    id: "doc-ahli-infra",
    projectId: "proj-ahli",
    folderId: "fld-prod",
    ownerUnitId: "org-team-iip",
    visibilityLevel: "team",
    sharedUnitIds: ["org-team-iip"],
    approvalStatus: "not_required",
    publishedBy: "Admin IIP",
    publishedAt: "2026-01-02T00:00:00.000Z",
    title: "Inventaris_Server_DB_&_SR_AHLI.md",
    format: "markdown",
    status: "published",
    author: "Admin IIP",
    content: "# Server",
    chunkCount: 3,
    updatedAt: "2026-01-02T00:00:00.000Z",
  },
  {
    id: "doc-ahli-api",
    projectId: "proj-ahli",
    folderId: null,
    ownerUnitId: "org-team-iip",
    visibilityLevel: "team",
    sharedUnitIds: ["org-team-iip"],
    approvalStatus: "not_required",
    publishedBy: "Admin IIP",
    publishedAt: "2026-01-02T00:00:00.000Z",
    title: "AHLI_Auth_Collection.postman_collection.json",
    format: "postman",
    status: "published",
    author: "Admin IIP",
    content: "{}",
    chunkCount: 2,
    updatedAt: "2026-01-02T00:00:00.000Z",
  },
  {
    id: "doc-ahli-draft",
    projectId: "proj-ahli",
    folderId: "fld-empty",
    ownerUnitId: "org-team-iip",
    visibilityLevel: "team",
    sharedUnitIds: ["org-team-iip"],
    approvalStatus: "not_required",
    publishedBy: null,
    publishedAt: null,
    title: "DRAFT_Rencana_AHLI_v2.md",
    format: "markdown",
    status: "draft",
    author: "Admin IIP",
    content: "# Draft",
    chunkCount: 0,
    updatedAt: "2026-01-02T00:00:00.000Z",
  },
  {
    id: "doc-saq-freeze",
    projectId: "proj-saq",
    folderId: null,
    ownerUnitId: "org-bur-saq",
    visibilityLevel: "company",
    sharedUnitIds: ["org-bur-saq", "org-cmp"],
    approvalStatus: "approved",
    publishedBy: "Admin SAQ",
    publishedAt: "2026-01-02T00:00:00.000Z",
    title: "Kebijakan_Freeze_Changes_2026.md",
    format: "markdown",
    status: "published",
    author: "Admin SAQ",
    content: "# Freeze",
    chunkCount: 4,
    updatedAt: "2026-01-02T00:00:00.000Z",
  },
  {
    id: "doc-empty-draft",
    projectId: "proj-empty",
    folderId: null,
    ownerUnitId: "org-team-empty",
    visibilityLevel: "team",
    sharedUnitIds: ["org-team-empty"],
    approvalStatus: "not_required",
    publishedBy: null,
    publishedAt: null,
    title: "Draft_Rahasia.md",
    format: "markdown",
    status: "draft",
    author: "Admin",
    content: "# Secret",
    chunkCount: 0,
    updatedAt: "2026-01-02T00:00:00.000Z",
  },
];

describe("scope-mentions helpers", () => {
  it("menghitung folder turunan secara rekursif dan aman", () => {
    expect(getDescendantFolderIds(FOLDERS, "fld-infra")).toEqual([
      "fld-infra",
      "fld-prod",
    ]);
    expect(getDescendantFolderIds(FOLDERS, "fld-missing")).toEqual([]);
  });

  it("membangun target mention hanya dari dokumen published beserta cakupan hierarki unit & folder", () => {
    const targets = buildScopeMentionTargets({
      orgUnits: ORG_UNITS,
      projects: PROJECTS,
      folders: FOLDERS,
      documents: DOCUMENTS,
    });

    const keys = targets.map((t) => t.key);
    // Draft & entitas kosong tidak boleh muncul
    expect(keys).not.toContain("doc:doc-ahli-draft");
    expect(keys).not.toContain("doc:doc-empty-draft");
    expect(keys).not.toContain("project:proj-empty");
    expect(keys).not.toContain("unit:org-team-empty");
    expect(keys).not.toContain("folder:fld-empty");

    // Project AHLI hanya berisi 2 dokumen published (draft tidak ikut)
    const projAhli = targets.find((t) => t.key === "project:proj-ahli");
    expect(projAhli?.docIds).toEqual(["doc-ahli-infra", "doc-ahli-api"]);
    expect(projAhli?.subtitle).toBe("Space · Tim IIP");

    // Unit Company mencakup dokumen turunan Bureau SAQ & Tim IIP
    const cmpUnit = targets.find((t) => t.key === "unit:org-cmp");
    expect(cmpUnit?.docIds).toEqual([
      "doc-ahli-infra",
      "doc-ahli-api",
      "doc-saq-freeze",
    ]);
    expect(cmpUnit?.subtitle).toBe("CMP · CMP");

    // Folder induk Infrastruktur mencakup dokumen di subfolder Production
    const infraFolder = targets.find((t) => t.key === "folder:fld-infra");
    expect(infraFolder?.docIds).toEqual(["doc-ahli-infra"]);
    expect(infraFolder?.subtitle).toBe("AHLI / Infrastruktur");

    const prodFolder = targets.find((t) => t.key === "folder:fld-prod");
    expect(prodFolder?.subtitle).toBe("AHLI / Infrastruktur / Production");
  });

  it("mendeteksi token @ aktif dan mengabaikan alamat email atau pola tidak valid", () => {
    expect(detectActiveAtMention("@", 1)).toEqual({
      start: 0,
      end: 1,
      query: "",
    });
    expect(detectActiveAtMention("@ah", 3)).toEqual({
      start: 0,
      end: 3,
      query: "ah",
    });
    expect(detectActiveAtMention("Bandingkan IP @ah dengan", 17)).toEqual({
      start: 14,
      end: 17,
      query: "ah",
    });
    expect(detectActiveAtMention("cek (@Bureau SAQ", 16)).toEqual({
      start: 5,
      end: 16,
      query: "Bureau SAQ",
    });
    expect(detectActiveAtMention("hubungi admin@contoh.co.id", 25)).toBeNull();
    expect(detectActiveAtMention("@ spasi langsung", 8)).toBeNull();
    expect(detectActiveAtMention("@baris1\nbaris2", 14)).toBeNull();
    expect(detectActiveAtMention(`@${"a".repeat(41)}`, 42)).toBeNull();
  });

  it("menyaring, meranking, dan mengecualikan item yang sudah dipilih", () => {
    const targets = buildScopeMentionTargets({
      orgUnits: ORG_UNITS,
      projects: PROJECTS,
      folders: FOLDERS,
      documents: DOCUMENTS,
    });

    // Query kosong menampilkan kategori berimbang
    const emptyQueryResults = filterScopeMentionTargets(targets, "");
    expect(emptyQueryResults.length).toBeGreaterThan(0);
    expect(new Set(emptyQueryResults.map((t) => t.kind)).size).toBe(4);

    // Multi-token + ranking exact/prefix label
    const ahliMatches = filterScopeMentionTargets(targets, "ahli");
    expect(ahliMatches[0]?.key).toBe("project:proj-ahli");

    const excluded = filterScopeMentionTargets(
      targets,
      "ahli",
      new Set(["project:proj-ahli"])
    );
    expect(excluded.some((t) => t.key === "project:proj-ahli")).toBe(false);

    const apiMatches = filterScopeMentionTargets(targets, "postman api");
    expect(apiMatches.map((t) => t.key)).toEqual(["doc:doc-ahli-api"]);
  });

  it("menangani substitusi teks di awal kalimat vs tengah kalimat", () => {
    const targets = buildScopeMentionTargets({
      orgUnits: ORG_UNITS,
      projects: PROJECTS,
      folders: FOLDERS,
      documents: DOCUMENTS,
    });
    const projAhli = targets.find((t) => t.key === "project:proj-ahli")!;

    // Awal kalimat: token @ dihapus bersih agar user langsung ketik pertanyaan
    const leadingMatch = detectActiveAtMention("@ah berapa IP prod?", 3)!;
    expect(applyScopeMentionSelection("@ah berapa IP prod?", leadingMatch, projAhli)).toEqual({
      nextText: "berapa IP prod?",
      nextCaret: 0,
    });

    // Tengah kalimat: token @ diganti label target agar kalimat tetap natural
    const midText = "Bandingkan IP prod @ah dan PortalKu";
    const midMatch = detectActiveAtMention(midText, 22)!;
    expect(applyScopeMentionSelection(midText, midMatch, projAhli)).toEqual({
      nextText: "Bandingkan IP prod AHLI dan PortalKu",
      nextCaret: 23,
    });

    // Tengah kalimat sebelum tanda baca: tidak menambah spasi ganda sebelum titik
    const punctText = "Jelaskan arsitektur @ah.";
    const punctMatch = detectActiveAtMention(punctText, 23)!;
    expect(applyScopeMentionSelection(punctText, punctMatch, projAhli)).toEqual({
      nextText: "Jelaskan arsitektur AHLI.",
      nextCaret: 24,
    });
  });

  it("menggabungkan docIds unik dari beberapa mention yang tumpang tindih", () => {
    const targets = buildScopeMentionTargets({
      orgUnits: ORG_UNITS,
      projects: PROJECTS,
      folders: FOLDERS,
      documents: DOCUMENTS,
    });
    expect(resolveChatScopeOverride([])).toBeNull();

    const teamIip = targets.find((t) => t.key === "unit:org-team-iip")!;
    const projAhli = targets.find((t) => t.key === "project:proj-ahli")!;
    const docSaq = targets.find((t) => t.key === "doc:doc-saq-freeze")!;

    const override = resolveChatScopeOverride([teamIip, projAhli, docSaq]);
    expect(override).not.toBeNull();
    expect(override?.docIds).toEqual([
      "doc-ahli-infra",
      "doc-ahli-api",
      "doc-saq-freeze",
    ]);
    expect(override?.mentions).toEqual([
      {
        key: "unit:org-team-iip",
        kind: "org_unit",
        id: "org-team-iip",
        label: "Tim IIP",
        docCount: 2,
      },
      {
        key: "project:proj-ahli",
        kind: "project",
        id: "proj-ahli",
        label: "AHLI",
        docCount: 2,
      },
      {
        key: "doc:doc-saq-freeze",
        kind: "document",
        id: "doc-saq-freeze",
        label: "Kebijakan_Freeze_Changes_2026.md",
        docCount: 1,
      },
    ]);
  });
});
