"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertOctagon,
  FileCode,
  FileUp,
  Loader2,
  Send,
  Share2,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { buildFolderOptionsForProject } from "@/lib/folder-tree";
import {
  ORG_LEVEL_LABEL,
  ORG_LEVEL_SHORT,
  canManageUnit,
  formatVisibilitySummary,
  getAvailableHierarchyLevels,
  getUnitBreadcrumb,
  resolveSharedUnitIds,
} from "@/lib/org-access";
import { DEMO_PERSONA_HEADER } from "@/lib/personas";
import {
  parsePostmanCollection,
  SAMPLE_POSTMAN_COLLECTION,
} from "@/lib/postman-parser";
import { scanForSecrets } from "@/lib/secret-scanner";
import type {
  DemoPersona,
  DocumentFormat,
  DocumentRecord,
  DocumentStatus,
  FolderRecord,
  OrgUnitRecord,
  ProjectRecord,
  SecretFinding,
  VisibilityLevel,
} from "@/lib/types";

interface DocumentEditorModalProps {
  open: boolean;
  onClose: () => void;
  orgUnits: OrgUnitRecord[];
  activePersona: DemoPersona;
  projects: ProjectRecord[];
  folders: FolderRecord[];
  editingDoc: DocumentRecord | null;
  presetMode?: "postman" | "secret_demo" | null;
  onSaved: (doc: DocumentRecord, syncLatencyMs?: number) => void;
}

export function DocumentEditorModal({
  open,
  onClose,
  orgUnits,
  activePersona,
  projects,
  folders,
  editingDoc,
  presetMode,
  onSaved,
}: DocumentEditorModalProps) {
  const [title, setTitle] = useState("");
  const [projectId, setProjectId] = useState("");
  const [folderId, setFolderId] = useState("");
  const [visibilityLevel, setVisibilityLevel] =
    useState<VisibilityLevel>("team");
  const [targetUnitIds, setTargetUnitIds] = useState<string[]>([]);
  const [format, setFormat] = useState<DocumentFormat>("markdown");
  const [author, setAuthor] = useState("");
  const [content, setContent] = useState("");
  const [inputTab, setInputTab] = useState<"editor" | "upload">("editor");
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [parseMessage, setParseMessage] = useState<string | null>(null);
  const [submittingStatus, setSubmittingStatus] =
    useState<DocumentStatus | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverFindings, setServerFindings] = useState<SecretFinding[]>([]);

  const manageableProjects = useMemo(
    () =>
      projects.filter((p) =>
        canManageUnit(activePersona, p.orgUnitId, orgUnits)
      ),
    [projects, activePersona, orgUnits]
  );

  useEffect(() => {
    if (!open) return;
    setServerError(null);
    setServerFindings([]);
    setParseMessage(null);
    setInputTab("editor");

    if (editingDoc) {
      setTitle(editingDoc.title);
      setProjectId(editingDoc.projectId);
      setFolderId(editingDoc.folderId ?? "");
      setVisibilityLevel(editingDoc.visibilityLevel);
      const breadcrumbIds = new Set(
        getAvailableHierarchyLevels(orgUnits, editingDoc.ownerUnitId).map(
          (item) => item.unit.id
        )
      );
      setTargetUnitIds(
        editingDoc.sharedUnitIds.filter(
          (id) =>
            id !== editingDoc.ownerUnitId &&
            (editingDoc.visibilityLevel === "targeted" ||
              !breadcrumbIds.has(id))
        )
      );
      setFormat(editingDoc.format);
      setAuthor(editingDoc.author);
      setContent(editingDoc.content);
      return;
    }

    const defaultProject = manageableProjects[0] ?? projects[0];
    const defaultOwnerUnit = orgUnits.find(
      (u) => u.id === defaultProject?.orgUnitId
    );
    setProjectId(defaultProject?.id ?? "");
    setFolderId("");
    setVisibilityLevel(defaultOwnerUnit?.level ?? "team");
    setTargetUnitIds([]);
    setAuthor(activePersona.name);

    if (presetMode === "postman") {
      const parsed = parsePostmanCollection(SAMPLE_POSTMAN_COLLECTION);
      setTitle("Merchant_Notification_&_Settlement.postman_collection.json");
      setFormat("postman");
      setContent(parsed.markdown);
      setParseMessage(
        `Berhasil memuat contoh Postman JSON (${parsed.endpointCount} endpoint dikonversi menjadi chunk mandiri).`
      );
    } else if (presetMode === "secret_demo") {
      setTitle("Uji_Zero_Secret_Policy.md");
      setFormat("markdown");
      setContent(
        `# Konfigurasi Koneksi Layanan (Uji Guardrail)\n\n## Kredensial Staging\n\n\`\`\`env\nSERVICE_ENV=staging\npassword=rahasia123\nAPI_BASE_URL=https://api-stg.internal.co.id\n\`\`\`\n\nHapus atau ubah \`password=rahasia123\` menjadi \`password=<VAULT_PASSWORD>\` agar tombol Publish aktif kembali.`
      );
    } else {
      setTitle("");
      setFormat("markdown");
      setContent("");
    }
  }, [
    open,
    editingDoc,
    presetMode,
    manageableProjects,
    projects,
    orgUnits,
    activePersona.name,
  ]);

  const selectedProject = useMemo(
    () => projects.find((p) => p.id === projectId) ?? null,
    [projects, projectId]
  );

  const ownerUnitId = selectedProject?.orgUnitId ?? activePersona.orgUnitId;

  const ownerBreadcrumb = useMemo(
    () => getUnitBreadcrumb(orgUnits, ownerUnitId),
    [orgUnits, ownerUnitId]
  );

  const hierarchyLevels = useMemo(
    () => getAvailableHierarchyLevels(orgUnits, ownerUnitId),
    [orgUnits, ownerUnitId]
  );

  const folderOptions = useMemo(
    () => buildFolderOptionsForProject(folders, projectId),
    [folders, projectId]
  );

  const selectableTargetUnits = useMemo(
    () => orgUnits.filter((u) => u.id !== ownerUnitId),
    [orgUnits, ownerUnitId]
  );

  const previewSharedUnitIds = useMemo(
    () =>
      resolveSharedUnitIds({
        orgUnits,
        ownerUnitId,
        visibilityLevel,
        targetUnitIds,
      }),
    [orgUnits, ownerUnitId, visibilityLevel, targetUnitIds]
  );

  const previewSummary = useMemo(
    () =>
      formatVisibilitySummary(
        {
          ownerUnitId,
          visibilityLevel,
          sharedUnitIds: previewSharedUnitIds,
        },
        orgUnits
      ),
    [ownerUnitId, visibilityLevel, previewSharedUnitIds, orgUnits]
  );

  const liveScan = useMemo(() => scanForSecrets(content), [content]);
  const allFindings =
    serverFindings.length > 0 ? serverFindings : liveScan.findings;
  const hasSecrets = liveScan.hasSecrets || serverFindings.length > 0;

  const toggleTargetUnit = (unitId: string) => {
    setTargetUnitIds((prev) =>
      prev.includes(unitId)
        ? prev.filter((id) => id !== unitId)
        : [...prev, unitId]
    );
  };

  const handleLoadSamplePostman = () => {
    const parsed = parsePostmanCollection(SAMPLE_POSTMAN_COLLECTION);
    setTitle("Merchant_Notification_&_Settlement.postman_collection.json");
    setFormat("postman");
    setContent(parsed.markdown);
    setInputTab("editor");
    setServerError(null);
    setServerFindings([]);
    setParseMessage(
      `Contoh Postman JSON dimuat (${parsed.endpointCount} endpoint terdeteksi).`
    );
  };

  const handleFileUpload = async (file: File | null) => {
    if (!file) return;
    setIsParsingFile(true);
    setServerError(null);
    setParseMessage(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/parse/file", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Gagal memproses file.");
      }

      setTitle(data.title);
      setFormat(data.format);
      setContent(data.content);
      setInputTab("editor");

      if (data.format === "postman") {
        setParseMessage(
          `Postman Collection berhasil dikonversi (${data.endpointCount} endpoint -> masing-masing 1 chunk Qdrant).`
        );
      } else if (data.format === "pdf") {
        setParseMessage(
          `Teks PDF berhasil diekstrak (${data.pageCount} halaman).`
        );
      } else {
        setParseMessage("File Markdown/teks berhasil dimuat ke editor.");
      }
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "Gagal mengunggah file."
      );
    } finally {
      setIsParsingFile(false);
    }
  };

  const handleSave = async (targetStatus: DocumentStatus) => {
    setSubmittingStatus(targetStatus);
    setServerError(null);
    setServerFindings([]);

    try {
      const url = editingDoc
        ? `/api/documents/${editingDoc.id}`
        : "/api/documents";
      const method = editingDoc ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          [DEMO_PERSONA_HEADER]: activePersona.id,
        },
        body: JSON.stringify({
          projectId,
          folderId: folderId || null,
          visibilityLevel,
          targetUnitIds,
          title,
          format,
          status: targetStatus,
          author,
          content,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (res.status === 422 && Array.isArray(data.findings)) {
          setServerFindings(data.findings);
        }
        throw new Error(data.error || "Gagal menyimpan dokumen.");
      }

      onSaved(data.document, data.syncLatencyMs);
      onClose();
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menyimpan."
      );
    } finally {
      setSubmittingStatus(null);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => !submittingStatus && onClose()}
      title={editingDoc ? "Edit Dokumen Pengetahuan" : "Tambah Dokumen Baru"}
      subtitle="Mendukung Markdown manual, auto-parser Postman Collection (.json), PDF, serta pengaturan Permission Sharing lintas level."
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-4">
        {/* Metadata Fields */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="doc-editor-title"
              className="label-sm mb-1 block text-[#18181B]"
            >
              Judul / Nama File
            </label>
            <Input
              id="doc-editor-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Jadwal_Freeze_Changes_Q1.md"
            />
          </div>

          <div>
            <label
              htmlFor="doc-editor-project"
              className="label-sm mb-1 block text-[#18181B]"
            >
              Space / Project Pemilik
            </label>
            <Select
              id="doc-editor-project"
              value={projectId}
              onChange={(e) => {
                const nextProjId = e.target.value;
                const nextProj = projects.find((p) => p.id === nextProjId);
                const nextUnit = orgUnits.find(
                  (u) => u.id === nextProj?.orgUnitId
                );
                setProjectId(nextProjId);
                setFolderId("");
                if (!editingDoc && nextUnit) {
                  setVisibilityLevel(nextUnit.level);
                }
              }}
            >
              {manageableProjects.map((p) => {
                const unit = orgUnits.find((u) => u.id === p.orgUnitId);
                return (
                  <option key={p.id} value={p.id}>
                    {p.name}
                    {unit ? ` (${unit.name})` : ""}
                  </option>
                );
              })}
            </Select>
          </div>

          <div>
            <label
              htmlFor="doc-editor-folder"
              className="label-sm mb-1 block text-[#18181B]"
            >
              Subfolder (Opsional)
            </label>
            <Select
              id="doc-editor-folder"
              value={folderId}
              onChange={(e) => setFolderId(e.target.value)}
            >
              <option value="">Root Space (Tanpa subfolder)</option>
              {folderOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.path}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label
              htmlFor="doc-editor-format"
              className="label-sm mb-1 block text-[#18181B]"
            >
              Format Sumber
            </label>
            <Select
              id="doc-editor-format"
              value={format}
              onChange={(e) => setFormat(e.target.value as DocumentFormat)}
            >
              <option value="markdown">Markdown (.md)</option>
              <option value="postman">Postman Collection (.json)</option>
              <option value="pdf">PDF Berbasis Teks (.pdf)</option>
            </Select>
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="doc-editor-author"
              className="label-sm mb-1 block text-[#18181B]"
            >
              Penulis
            </label>
            <Input
              id="doc-editor-author"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Nama penulis atau PIC unit"
            />
          </div>
        </div>

        {/* Permission & Target Sharing Section */}
        <div className="rounded-[8px] border border-[#E4E6EB] bg-[#F6F7F9] p-3.5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Share2
                className="h-4 w-4 text-[#00528C]"
                aria-hidden="true"
              />
              <p className="label-md text-[#18181B]">
                Permission &amp; Target Sharing
              </p>
            </div>
            <span className="caption font-mono text-[#52525B]">
              Pemilik: {ownerBreadcrumb.map((u) => u.code).join(" / ")}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="doc-editor-visibility"
                className="label-sm mb-1 block text-[#18181B]"
              >
                Cakupan Hierarki (Worktree Level)
              </label>
              <Select
                id="doc-editor-visibility"
                value={visibilityLevel}
                onChange={(e) =>
                  setVisibilityLevel(e.target.value as VisibilityLevel)
                }
              >
                {hierarchyLevels.map(({ level, unit }) => (
                  <option key={level} value={level}>
                    {ORG_LEVEL_LABEL[level]} ({unit.name})
                  </option>
                ))}
                <option value="targeted">
                  Targeted (Hanya unit pemilik + unit pilihan)
                </option>
              </Select>
            </div>

            <div>
              <p className="label-sm mb-1 text-[#18181B]">
                Ringkasan Akses Aktif
              </p>
              <div className="flex min-h-[40px] items-center rounded-[8px] border border-[#E4E6EB] bg-[#FFFFFF] px-3 py-2 text-[12.5px] font-medium text-[#00528C]">
                {previewSummary}
              </div>
            </div>
          </div>

          {/* Targeted Multi-Unit Cross-Branch Picker */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <p className="label-sm text-[#18181B]">
                Target Unit Spesifik (Opsional / Lintas Cabang)
              </p>
              {targetUnitIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setTargetUnitIds([])}
                  className="caption text-[#00528C] hover:underline cursor-pointer"
                >
                  Hapus pilihan ({targetUnitIds.length})
                </button>
              )}
            </div>
            <div className="grid max-h-[140px] gap-1.5 overflow-y-auto rounded-[6px] border border-[#CFD4DC] bg-[#FFFFFF] p-2 sm:grid-cols-2">
              {selectableTargetUnits.map((unit) => {
                const checked = targetUnitIds.includes(unit.id);
                return (
                  <label
                    key={unit.id}
                    className={`flex items-center gap-2 rounded-[6px] px-2 py-1.5 text-[12px] cursor-pointer transition-colors ${
                      checked
                        ? "bg-[#EBF4FB] text-[#00528C]"
                        : "text-[#18181B] hover:bg-[#F6F7F9]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleTargetUnit(unit.id)}
                      className="h-3.5 w-3.5 shrink-0 rounded-[4px] border-[#9CA3AF] accent-[#0066AE]"
                    />
                    <span className="shrink-0 rounded-[4px] border border-[#CFD4DC] bg-[#FFFFFF] px-1 py-0 font-mono text-[10px] text-[#52525B]">
                      {ORG_LEVEL_SHORT[unit.level]}
                    </span>
                    <span className="truncate">{unit.name}</span>
                  </label>
                );
              })}
            </div>
            <p className="caption mt-1.5 text-[#52525B]">
              Catatan Governance: saat ini hanya Admin unit pemilik atau Super
              Admin yang dapat langsung mempublikasikan dokumen. Pada fase
              berikutnya, perluasan sharing lintas level akan melalui alur
              Approval Workflow sebelum masuk ke Qdrant.
            </p>
          </div>
        </div>

        {/* Mode Switch + Sample Postman Button */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E6EB] pb-3">
          <div
            className="flex items-center gap-2"
            role="tablist"
            aria-label="Metode input konten"
          >
            <button
              type="button"
              role="tab"
              aria-selected={inputTab === "editor"}
              onClick={() => setInputTab("editor")}
              className={`label-sm min-h-[36px] rounded-[6px] px-3 py-1.5 cursor-pointer ${
                inputTab === "editor"
                  ? "bg-[#EBF4FB] text-[#00528C]"
                  : "text-[#52525B] hover:bg-[#F6F7F9] hover:text-[#18181B]"
              }`}
            >
              Editor Markdown
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={inputTab === "upload"}
              onClick={() => setInputTab("upload")}
              className={`label-sm min-h-[36px] rounded-[6px] px-3 py-1.5 cursor-pointer ${
                inputTab === "upload"
                  ? "bg-[#EBF4FB] text-[#00528C]"
                  : "text-[#52525B] hover:bg-[#F6F7F9] hover:text-[#18181B]"
              }`}
            >
              Unggah File (.md / .json / .pdf)
            </button>
          </div>

          <Button
            variant="secondary"
            size="compact"
            onClick={handleLoadSamplePostman}
          >
            <FileCode className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Muat Contoh Postman JSON</span>
          </Button>
        </div>

        {/* Parse Info Banner */}
        {parseMessage && (
          <div className="rounded-[8px] border border-[#0066AE]/30 bg-[#EBF4FB] px-3 py-2 text-[13px] text-[#18181B]">
            {parseMessage}
          </div>
        )}

        {/* Input Body */}
        {inputTab === "upload" ? (
          <div className="flex flex-col items-center justify-center rounded-[8px] border border-dashed border-[#CFD4DC] bg-[#F6F7F9] px-6 py-10 text-center">
            <FileUp className="h-8 w-8 text-[#0066AE]" aria-hidden="true" />
            <p className="label-md mt-3 text-[#18181B]">
              Pilih file Markdown, Postman Collection JSON, atau PDF
            </p>
            <p className="caption mt-1 text-[#52525B]">
              Maksimum ukuran file 2 MB. File akan diproses otomatis menjadi
              Markdown terstruktur.
            </p>
            <label className="mt-4 inline-flex h-10 cursor-pointer items-center justify-center rounded-[6px] bg-[#0066AE] px-6 text-[14px] font-medium text-[#FFFFFF] hover:bg-[#00528C] tactile-btn">
              {isParsingFile ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2
                    className="h-4 w-4 animate-spin"
                    aria-hidden="true"
                  />
                  <span>Memproses file...</span>
                </span>
              ) : (
                <span>Pilih File dari Komputer</span>
              )}
              <input
                type="file"
                accept=".md,.txt,.json,.pdf"
                disabled={isParsingFile}
                onChange={(e) => handleFileUpload(e.target.files?.[0] ?? null)}
                className="sr-only"
              />
            </label>
          </div>
        ) : (
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="doc-editor-content"
                className="label-sm text-[#18181B]"
              >
                Konten Dokumen (Markdown)
              </label>
              <span className="caption font-mono tabular-nums text-[#52525B]">
                {content.length.toLocaleString("id-ID")} / 50.000 karakter
              </span>
            </div>
            <textarea
              id="doc-editor-content"
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                setServerFindings([]);
                setServerError(null);
              }}
              rows={10}
              placeholder="Tulis dokumentasi dengan heading ## per bagian atau endpoint..."
              className="w-full rounded-[8px] border border-[#CFD4DC] bg-[#FFFFFF] p-3 font-mono text-[13px] leading-5 text-[#18181B] placeholder:text-[#65656F] hover:border-[#9CA3AF] focus-visible:border-[#0066AE] focus-visible:ring-2 focus-visible:ring-[#0066AE]/25 focus-visible:outline-none"
            />
          </div>
        )}

        {/* Live Zero-Secret Policy Alert */}
        {hasSecrets && (
          <div
            role="alert"
            className="rounded-[8px] border border-[#D04437] bg-[#FEF2F1] p-3"
          >
            <div className="flex items-start gap-2.5">
              <ShieldAlert
                className="mt-0.5 h-5 w-5 shrink-0 text-[#B42318]"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="label-md text-[#B42318]">
                  Zero-Secret Policy Guardrail: Publikasi Diblokir
                </p>
                <p className="body-sm mt-0.5 text-[#18181B]">
                  Terdeteksi {allFindings.length} pola kredensial sensitif.
                  Tombol <strong>Simpan &amp; Publish</strong> dinonaktifkan agar
                  rahasia tidak masuk ke Qdrant. Gunakan placeholder seperti{" "}
                  <code className="rounded bg-[#FFFFFF] px-1 text-[12px]">
                    &lt;PASSWORD&gt;
                  </code>{" "}
                  atau{" "}
                  <code className="rounded bg-[#FFFFFF] px-1 text-[12px]">
                    &lt;JWT_FROM_AUTH_SERVICE&gt;
                  </code>
                  .
                </p>
                <ul className="mt-2 space-y-1">
                  {allFindings.map((finding, idx) => (
                    <li
                      key={`${finding.line}-${finding.rule}-${idx}`}
                      className="caption flex flex-wrap items-center gap-1.5 text-[#B42318]"
                    >
                      <span className="font-medium">
                        Baris {finding.line}:
                      </span>
                      <span>{finding.label}</span>
                      <code className="rounded border border-[#E4E6EB] bg-[#FFFFFF] px-1.5 py-0.5 text-[#18181B]">
                        {finding.maskedMatch}
                      </code>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Generic Server Error */}
        {serverError && !hasSecrets && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-[8px] border border-[#D04437] bg-[#FEF2F1] p-3 text-[13px] text-[#B42318]"
          >
            <AlertOctagon
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span>{serverError}</span>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#E4E6EB] pt-4">
          <Button
            variant="tertiary"
            onClick={onClose}
            disabled={Boolean(submittingStatus)}
          >
            Batal
          </Button>
          <Button
            variant="secondary"
            onClick={() => handleSave("draft")}
            disabled={
              Boolean(submittingStatus) ||
              !title.trim() ||
              !content.trim() ||
              !projectId
            }
          >
            {submittingStatus === "draft" ? (
              <>
                <Loader2
                  className="h-4 w-4 animate-spin"
                  aria-hidden="true"
                />
                <span>Menyimpan Draft...</span>
              </>
            ) : (
              <span>Simpan sebagai Draft</span>
            )}
          </Button>
          <Button
            variant="primary"
            onClick={() => handleSave("published")}
            disabled={
              hasSecrets ||
              Boolean(submittingStatus) ||
              !title.trim() ||
              !content.trim() ||
              !projectId
            }
          >
            {submittingStatus === "published" ? (
              <>
                <Loader2
                  className="h-4 w-4 animate-spin"
                  aria-hidden="true"
                />
                <span>Memproses &amp; Indexing Qdrant...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Simpan &amp; Publish</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
