"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { ORG_LEVEL_SHORT, canManageUnit } from "@/lib/org-access";
import { DEMO_PERSONA_HEADER } from "@/lib/personas";
import type {
  DemoPersona,
  OrgUnitRecord,
  ProjectColor,
  ProjectRecord,
} from "@/lib/types";

interface NewProjectModalProps {
  open: boolean;
  onClose: () => void;
  orgUnits: OrgUnitRecord[];
  activePersona: DemoPersona;
  onCreated: (project: ProjectRecord) => void;
}

export function NewProjectModal({
  open,
  onClose,
  orgUnits,
  activePersona,
  onCreated,
}: NewProjectModalProps) {
  const manageableUnits = useMemo(
    () =>
      orgUnits.filter((u) => canManageUnit(activePersona, u.id, orgUnits)),
    [orgUnits, activePersona]
  );

  const [orgUnitId, setOrgUnitId] = useState(activePersona.orgUnitId);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState<ProjectColor>("primary");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setOrgUnitId(
      manageableUnits.some((u) => u.id === activePersona.orgUnitId)
        ? activePersona.orgUnitId
        : manageableUnits[0]?.id ?? ""
    );
    setName("");
    setDescription("");
    setColor("primary");
    setError(null);
  }, [open, activePersona.orgUnitId, manageableUnits]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          [DEMO_PERSONA_HEADER]: activePersona.id,
        },
        body: JSON.stringify({ orgUnitId, name, description, color }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal membuat space/project.");
      }
      onCreated(data.project);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal membuat space.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => !isSaving && onClose()}
      title="Tambah Space / Kategori Project"
      subtitle="Buat ruang pengetahuan baru di bawah unit organisasi yang Anda kelola."
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="new-project-unit"
            className="label-sm mb-1 block text-[#292A2E]"
          >
            Unit Organisasi Pemilik
          </label>
          <Select
            id="new-project-unit"
            value={orgUnitId}
            onChange={(e) => setOrgUnitId(e.target.value)}
          >
            {manageableUnits.map((unit) => (
              <option key={unit.id} value={unit.id}>
                [{ORG_LEVEL_SHORT[unit.level]}] {unit.name}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label
            htmlFor="new-project-name"
            className="label-sm mb-1 block text-[#292A2E]"
          >
            Nama Space / Project
          </label>
          <Input
            id="new-project-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Settlement & Recon"
            required
          />
        </div>

        <div>
          <label
            htmlFor="new-project-description"
            className="label-sm mb-1 block text-[#292A2E]"
          >
            Deskripsi Singkat
          </label>
          <Input
            id="new-project-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Cakupan dokumentasi layanan atau kebijakan unit"
          />
        </div>

        <div>
          <label
            htmlFor="new-project-color"
            className="label-sm mb-1 block text-[#292A2E]"
          >
            Penanda Project
          </label>
          <Select
            id="new-project-color"
            value={color}
            onChange={(e) => setColor(e.target.value as ProjectColor)}
          >
            <option value="primary">Biru Utama (#1868DB)</option>
            <option value="neutral">Abu Arang (#292A2E)</option>
            <option value="muted">Abu Halus (#666870)</option>
          </Select>
        </div>

        {error && (
          <p role="alert" className="body-sm text-[#B42318]">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="tertiary" onClick={onClose} disabled={isSaving}>
            Batal
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={isSaving || name.trim().length < 2 || !orgUnitId}
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Menyimpan...</span>
              </>
            ) : (
              <span>Simpan Space</span>
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
