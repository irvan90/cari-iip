import type { DemoPersona } from "@/lib/types";

export const DEMO_PERSONA_HEADER = "x-demo-persona-id";
export const DEFAULT_PERSONA_ID = "super-admin";

export const DEMO_PERSONAS: DemoPersona[] = [
  {
    id: "super-admin",
    name: "Super Admin Enterprise",
    title: "Enterprise Knowledge Admin",
    role: "super_admin",
    orgUnitId: "org-company",
    unitCode: "COMP",
    unitName: "PT Contoh Enterprise Digital",
    summary:
      "Akses penuh, dapat mengelola dan mempublikasikan dokumen lintas seluruh unit.",
  },
  {
    id: "admin-iip",
    name: "Admin Tim IIP",
    title: "Unit Admin · Tim IIP",
    role: "unit_admin",
    orgUnitId: "org-team-iip",
    unitCode: "TEAM-IIP",
    unitName: "Tim IIP",
    summary:
      "Kelola & publish dokumen Tim IIP; baca share dari HCM, SAQ, UAT, dan BA.",
  },
  {
    id: "admin-hcm",
    name: "Admin Tim HCM",
    title: "Unit Admin · Tim HCM",
    role: "unit_admin",
    orgUnitId: "org-team-hcm",
    unitCode: "TEAM-HCM",
    unitName: "Tim HCM",
    summary:
      "Kelola & publish aturan kerja (Company); terisolasi dari dokumen internal IT.",
  },
  {
    id: "admin-saq",
    name: "Admin Bureau SAQ",
    title: "Unit Admin · Bureau SAQ",
    role: "unit_admin",
    orgUnitId: "org-bur-saq",
    unitCode: "BUR-SAQ",
    unitName: "Bureau SAQ",
    summary:
      "Kelola & publish jadwal freeze changes (Divisi SAQ, share ke Group Teknologi).",
  },
  {
    id: "admin-uat",
    name: "Admin Bureau UAT",
    title: "Unit Admin · Bureau UAT",
    role: "unit_admin",
    orgUnitId: "org-bur-uat",
    unitCode: "BUR-UAT",
    unitName: "Bureau UAT",
    summary:
      "Kelola & publish hasil testing (Group Operasional / Divisi QA, Targeted ke Tim IIP).",
  },
  {
    id: "member-iip",
    name: "Member Tim IIP",
    title: "Viewer · Tim IIP",
    role: "member",
    orgUnitId: "org-team-iip",
    unitCode: "TEAM-IIP",
    unitName: "Tim IIP",
    summary:
      "Read-only: lihat Company HCM, Group Teknologi SAQ, Targeted UAT/BA, dan Tim IIP.",
  },
  {
    id: "member-coreops",
    name: "Member Tim Core Ops",
    title: "Viewer · Tim Core Ops",
    role: "member",
    orgUnitId: "org-team-coreops",
    unitCode: "TEAM-CORE",
    unitName: "Tim Core Ops",
    summary:
      "Read-only pembanding: lihat Company HCM, Group Teknologi SAQ, dan internal Core Ops; terisolasi dari IIP/UAT/BA.",
  },
];

const PERSONA_MAP = new Map(DEMO_PERSONAS.map((p) => [p.id, p]));

export function getPersonaById(id?: string | null): DemoPersona {
  if (id && PERSONA_MAP.has(id)) {
    return PERSONA_MAP.get(id)!;
  }
  return PERSONA_MAP.get(DEFAULT_PERSONA_ID)!;
}

export function resolvePersonaFromRequest(request: Request): DemoPersona {
  const headerId = request.headers.get(DEMO_PERSONA_HEADER);
  return getPersonaById(headerId);
}
