import { describe, expect, it } from "vitest";
import {
  canManageDocument,
  canManageUnit,
  canReadDocument,
  formatVisibilitySummary,
  getAncestorUnitIds,
  getDescendantUnitIds,
  getReadableQdrantUnitIds,
  resolveSharedUnitIds,
} from "@/lib/org-access";
import { getPersonaById } from "@/lib/personas";
import { SEED_ORG_UNITS } from "@/lib/seed-data";
import type { OrgUnitRecord } from "@/lib/types";

const ORG_UNITS: OrgUnitRecord[] = SEED_ORG_UNITS.map((u) => ({
  ...u,
  createdAt: "2026-12-13T00:00:00.000Z",
}));

describe("org-access enterprise hierarchy & permissions", () => {
  it("menghitung ancestor 6 level dari Company sampai Team IIP", () => {
    const ancestorsIip = getAncestorUnitIds(ORG_UNITS, "org-team-iip");
    expect(ancestorsIip).toEqual([
      "org-company",
      "org-grp-tech",
      "org-div-app",
      "org-sub-plat",
      "org-bur-iad",
      "org-team-iip",
    ]);

    expect(getAncestorUnitIds(ORG_UNITS, "org-bur-saq")).toEqual([
      "org-company",
      "org-grp-tech",
      "org-div-saq",
      "org-sub-saq",
      "org-bur-saq",
    ]);

    expect(getAncestorUnitIds(ORG_UNITS, "org-bur-uat")).toEqual([
      "org-company",
      "org-grp-ops",
      "org-div-uat",
      "org-sub-uat",
      "org-bur-uat",
    ]);

    expect(getAncestorUnitIds(ORG_UNITS, "org-bur-ba")).toEqual([
      "org-company",
      "org-grp-ops",
      "org-div-ba",
      "org-sub-ba",
      "org-bur-ba",
    ]);
  });

  it("menghitung seluruh descendant dari Bureau IAD", () => {
    const descendants = getDescendantUnitIds(ORG_UNITS, "org-bur-iad");
    expect(descendants).toEqual([
      "org-bur-iad",
      "org-team-iip",
      "org-team-coreops",
    ]);
  });

  it("menyelesaikan sharedUnitIds untuk level hierarki & targeted lintas cabang", () => {
    const hcmCompany = resolveSharedUnitIds({
      orgUnits: ORG_UNITS,
      ownerUnitId: "org-team-hcm",
      visibilityLevel: "company",
    });
    expect(hcmCompany).toContain("org-team-hcm");
    expect(hcmCompany).toContain("org-company");

    const saqGroup = resolveSharedUnitIds({
      orgUnits: ORG_UNITS,
      ownerUnitId: "org-bur-saq",
      visibilityLevel: "group",
    });
    expect(saqGroup).toEqual(["org-bur-saq", "org-grp-tech"]);

    const saqDivision = resolveSharedUnitIds({
      orgUnits: ORG_UNITS,
      ownerUnitId: "org-bur-saq",
      visibilityLevel: "division",
    });
    expect(saqDivision).toEqual(["org-bur-saq", "org-div-saq"]);

    const baGroup = resolveSharedUnitIds({
      orgUnits: ORG_UNITS,
      ownerUnitId: "org-bur-ba",
      visibilityLevel: "group",
    });
    expect(baGroup).toEqual(["org-bur-ba", "org-grp-ops"]);

    const uatTargeted = resolveSharedUnitIds({
      orgUnits: ORG_UNITS,
      ownerUnitId: "org-bur-uat",
      visibilityLevel: "targeted",
      targetUnitIds: ["org-team-iip"],
    });
    expect(uatTargeted).toEqual(["org-bur-uat", "org-team-iip"]);
  });

  it("menegakkan read permission lintas unit dan isolasi antar tim", () => {
    const superAdmin = getPersonaById("super-admin");
    const adminIip = getPersonaById("admin-iip");
    const memberIip = getPersonaById("member-iip");
    const memberCore = getPersonaById("member-coreops");
    const adminHcm = getPersonaById("admin-hcm");
    const adminUat = getPersonaById("admin-uat");

    const hcmCompanyDoc = {
      status: "published",
      ownerUnitId: "org-team-hcm",
      sharedUnitIds: resolveSharedUnitIds({
        orgUnits: ORG_UNITS,
        ownerUnitId: "org-team-hcm",
        visibilityLevel: "company",
      }),
    };

    const saqGroupDoc = {
      status: "published",
      ownerUnitId: "org-bur-saq",
      sharedUnitIds: resolveSharedUnitIds({
        orgUnits: ORG_UNITS,
        ownerUnitId: "org-bur-saq",
        visibilityLevel: "group",
      }),
    };

    const saqDivisionOnlyDoc = {
      status: "published",
      ownerUnitId: "org-bur-saq",
      sharedUnitIds: resolveSharedUnitIds({
        orgUnits: ORG_UNITS,
        ownerUnitId: "org-bur-saq",
        visibilityLevel: "division",
      }),
    };

    const baGroupDoc = {
      status: "published",
      ownerUnitId: "org-bur-ba",
      sharedUnitIds: resolveSharedUnitIds({
        orgUnits: ORG_UNITS,
        ownerUnitId: "org-bur-ba",
        visibilityLevel: "group",
      }),
    };

    const uatTargetedIipDoc = {
      status: "published",
      ownerUnitId: "org-bur-uat",
      sharedUnitIds: resolveSharedUnitIds({
        orgUnits: ORG_UNITS,
        ownerUnitId: "org-bur-uat",
        visibilityLevel: "targeted",
        targetUnitIds: ["org-team-iip"],
      }),
    };

    const coreOpsTeamDoc = {
      status: "published",
      ownerUnitId: "org-team-coreops",
      sharedUnitIds: resolveSharedUnitIds({
        orgUnits: ORG_UNITS,
        ownerUnitId: "org-team-coreops",
        visibilityLevel: "team",
      }),
    };

    const iipDraftDoc = {
      status: "draft",
      ownerUnitId: "org-team-iip",
      sharedUnitIds: ["org-team-iip"],
    };

    // Company-wide HCM terbaca oleh semua persona
    expect(canReadDocument(memberIip, hcmCompanyDoc, ORG_UNITS)).toBe(true);
    expect(canReadDocument(memberCore, hcmCompanyDoc, ORG_UNITS)).toBe(true);
    expect(canReadDocument(adminHcm, hcmCompanyDoc, ORG_UNITS)).toBe(true);

    // Group Teknologi SAQ terbaca oleh IIP & Core Ops, tetapi terisolasi dari Tim HCM & Bureau UAT (Group Operasional)
    expect(canReadDocument(memberIip, saqGroupDoc, ORG_UNITS)).toBe(true);
    expect(canReadDocument(memberCore, saqGroupDoc, ORG_UNITS)).toBe(true);
    expect(canReadDocument(adminHcm, saqGroupDoc, ORG_UNITS)).toBe(false);
    expect(canReadDocument(adminUat, saqGroupDoc, ORG_UNITS)).toBe(false);

    // Division SAQ saja terisolasi dari Tim IIP (karena SAQ divisi terpisah DIV-SAQ)
    expect(canReadDocument(memberIip, saqDivisionOnlyDoc, ORG_UNITS)).toBe(false);

    // Group Operasional BA terbaca oleh Bureau UAT (sesama Group Operasional), terisolasi dari Tim IIP
    expect(canReadDocument(adminUat, baGroupDoc, ORG_UNITS)).toBe(true);
    expect(canReadDocument(memberIip, baGroupDoc, ORG_UNITS)).toBe(false);

    // Targeted UAT -> Tim IIP terbaca oleh Tim IIP, tetapi terisolasi dari Core Ops & HCM
    expect(canReadDocument(memberIip, uatTargetedIipDoc, ORG_UNITS)).toBe(true);
    expect(canReadDocument(memberCore, uatTargetedIipDoc, ORG_UNITS)).toBe(false);
    expect(canReadDocument(adminHcm, uatTargetedIipDoc, ORG_UNITS)).toBe(false);

    // Internal Tim Core Ops terisolasi dari Admin & Member Tim IIP
    expect(canReadDocument(adminIip, coreOpsTeamDoc, ORG_UNITS)).toBe(false);
    expect(canReadDocument(memberIip, coreOpsTeamDoc, ORG_UNITS)).toBe(false);
    expect(canReadDocument(memberCore, coreOpsTeamDoc, ORG_UNITS)).toBe(true);

    // Draft Tim IIP hanya terlihat Admin Tim IIP & Super Admin, tidak terlihat Member Tim IIP
    expect(canReadDocument(superAdmin, iipDraftDoc, ORG_UNITS)).toBe(true);
    expect(canReadDocument(adminIip, iipDraftDoc, ORG_UNITS)).toBe(true);
    expect(canReadDocument(memberIip, iipDraftDoc, ORG_UNITS)).toBe(false);
  });

  it("membatasi hak kelola unit_admin hanya pada unitnya sendiri", () => {
    const superAdmin = getPersonaById("super-admin");
    const adminIip = getPersonaById("admin-iip");
    const memberIip = getPersonaById("member-iip");

    expect(canManageUnit(superAdmin, "org-team-hcm", ORG_UNITS)).toBe(true);
    expect(canManageUnit(adminIip, "org-team-iip", ORG_UNITS)).toBe(true);
    expect(canManageUnit(adminIip, "org-team-hcm", ORG_UNITS)).toBe(false);
    expect(canManageUnit(adminIip, "org-bur-uat", ORG_UNITS)).toBe(false);
    expect(canManageUnit(memberIip, "org-team-iip", ORG_UNITS)).toBe(false);

    expect(
      canManageDocument(adminIip, { ownerUnitId: "org-team-iip" }, ORG_UNITS)
    ).toBe(true);
    expect(
      canManageDocument(adminIip, { ownerUnitId: "org-bur-saq" }, ORG_UNITS)
    ).toBe(false);
  });

  it("menghasilkan allowedUnitIds untuk Qdrant dan label summary tanpa em dash", () => {
    const superAdmin = getPersonaById("super-admin");
    const memberIip = getPersonaById("member-iip");

    expect(getReadableQdrantUnitIds(superAdmin, ORG_UNITS)).toBeNull();
    expect(getReadableQdrantUnitIds(memberIip, ORG_UNITS)).toEqual([
      "org-company",
      "org-grp-tech",
      "org-div-app",
      "org-sub-plat",
      "org-bur-iad",
      "org-team-iip",
    ]);

    const targetedLabel = formatVisibilitySummary(
      {
        ownerUnitId: "org-bur-ba",
        visibilityLevel: "targeted",
        sharedUnitIds: ["org-bur-ba", "org-team-iip", "org-bur-uat"],
      },
      ORG_UNITS
    );
    expect(targetedLabel).toBe("Targeted: Tim IIP, Bureau UAT");
    expect(targetedLabel).not.toContain("—");
  });
});
