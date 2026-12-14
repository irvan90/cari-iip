"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { buildFolderOptionsForProject } from "@/lib/folder-tree";
import { canManageUnit } from "@/lib/org-access";
import { DEMO_PERSONA_HEADER } from "@/lib/personas";
import type {
  DemoPersona,
  FolderRecord,
  OrgUnitRecord,
  ProjectRecord,
} from "@/lib/types";

interface NewFolderModalProps {
  open: boolean;
  onClose: () => void;
  orgUnits: OrgUnitRecord[];
  activePersona: DemoPersona;
  projects: ProjectRecord[];
  folders: FolderRecord[];
  defaultProjectId: string;
  defaultParentId: string | null;
  onCreated: (folder: FolderRecord) => void;
}

export function NewFolderModal({
  open,
  onClose,
  orgUnits,
  activePersona,
  projects,
  folders,
  defaultProjectId,
  defaultParentId,
  onCreated,
}: NewFolderModalProps) {
  const manageableProjects = useMemo(
    () =>
      projects.filter((p) =>
        canManageUnit(activePersona, p.orgUnitId, orgUnits)
      ),
    [projects, activePersona, orgUnits]
  );

  const [projectId, setProjectId] = useState(defaultProjectId);
  const [parentId, setParentId] = useState(defaultParentId ?? "");
  const [name, setName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setProjectId(defaultProjectId || manageableProjects[0]?.id || "");
    setParentId(defaultParentId ?? "");
    setName("");
    setError(null);
  }, [open, defaultProjectId, defaultParentId, manageableProjects]);

  const parentOptions = useMemo(() => {
    return buildFolderOptionsForProject(folders, projectId).filter(
      (opt) => opt.depth < 3
    );
  }, [folders, projectId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !projectId) return;

    setIsSaving(true);
    setError(null);

    try {
      const res = await fetch("/api/folders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          [DEMO_PERSONA_HEADER]: activePersona.id,
        },
        body: JSON.stringify({
          projectId,
          parentId: parentId || null,
          name: name.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal membuat subfolder.");
      }

      onCreated(data.folder);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal membuat subfolder.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => !isSaving && onClose()}
      title="Tambah Subfolder di Project"
      subtitle="Kelompokkan dokumen di Dynamic Scope agar lebih terstruktur (maksimal 3 tingkat)."
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="new-folder-project"
            className="label-sm mb-1 block text-[#18181B]"
          >
            Space / Project
          </label>
          <Select
            id="new-folder-project"
            value={projectId}
            onChange={(e) => {
              setProjectId(e.target.value);
              setParentId("");
            }}
          >
            {manageableProjects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label
            htmlFor="new-folder-parent"
            className="label-sm mb-1 block text-[#18181B]"
          >
            Lokasi Induk
          </label>
          <Select
            id="new-folder-parent"
            value={parentId}
            onChange={(e) => setParentId(e.target.value)}
          >
            <option value="">Root Project (Level Atas)</option>
            {parentOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.path}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label
            htmlFor="new-folder-name"
            className="label-sm mb-1 block text-[#18181B]"
          >
            Nama Subfolder
          </label>
          <Input
            id="new-folder-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: API Specs, Runbooks, Arsitektur"
            required
          />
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
            disabled={isSaving || name.trim().length < 1 || !projectId}
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Menyimpan...</span>
              </>
            ) : (
              <span>Simpan Subfolder</span>
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
