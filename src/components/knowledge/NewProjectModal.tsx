"use client";

import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import type { ProjectColor, ProjectRecord } from "@/lib/types";

interface NewProjectModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (project: ProjectRecord) => void;
}

export function NewProjectModal({
  open,
  onClose,
  onCreated,
}: NewProjectModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState<ProjectColor>("primary");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setError(null);

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description, color }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal membuat project.");
      }
      onCreated(data.project);
      setName("");
      setDescription("");
      setColor("primary");
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal membuat project.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => !isSaving && onClose()}
      title="Tambah Kategori Project"
      subtitle="Buat ruang pengetahuan baru untuk mengelompokkan dokumentasi teknis."
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="new-project-name" className="label-sm mb-1 block text-[#292A2E]">
            Nama Project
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
          <label htmlFor="new-project-description" className="label-sm mb-1 block text-[#292A2E]">
            Deskripsi Singkat
          </label>
          <Input
            id="new-project-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Cakupan dokumentasi layanan atau squad"
          />
        </div>

        <div>
          <label htmlFor="new-project-color" className="label-sm mb-1 block text-[#292A2E]">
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

        {error && <p className="body-sm text-[#B42318]">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="tertiary" onClick={onClose} disabled={isSaving}>
            Batal
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={isSaving || name.trim().length < 2}
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Menyimpan...</span>
              </>
            ) : (
              <span>Simpan Project</span>
            )}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
