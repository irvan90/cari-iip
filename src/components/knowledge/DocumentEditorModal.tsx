"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertOctagon,
  FileCode,
  FileUp,
  Loader2,
  Send,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import {
  parsePostmanCollection,
  SAMPLE_POSTMAN_COLLECTION,
} from "@/lib/postman-parser";
import { scanForSecrets } from "@/lib/secret-scanner";
import type {
  DocumentFormat,
  DocumentRecord,
  DocumentStatus,
  ProjectRecord,
  SecretFinding,
} from "@/lib/types";

interface DocumentEditorModalProps {
  open: boolean;
  onClose: () => void;
  projects: ProjectRecord[];
  editingDoc: DocumentRecord | null;
  presetMode?: "postman" | "secret_demo" | null;
  onSaved: (doc: DocumentRecord, syncLatencyMs?: number) => void;
}

export function DocumentEditorModal({
  open,
  onClose,
  projects,
  editingDoc,
  presetMode,
  onSaved,
}: DocumentEditorModalProps) {
  const [title, setTitle] = useState("");
  const [projectId, setProjectId] = useState("");
  const [format, setFormat] = useState<DocumentFormat>("markdown");
  const [author, setAuthor] = useState("Simulasi Admin IIP");
  const [content, setContent] = useState("");
  const [inputTab, setInputTab] = useState<"editor" | "upload">("editor");
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [parseMessage, setParseMessage] = useState<string | null>(null);
  const [submittingStatus, setSubmittingStatus] =
    useState<DocumentStatus | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverFindings, setServerFindings] = useState<SecretFinding[]>([]);

  useEffect(() => {
    if (!open) return;
    setServerError(null);
    setServerFindings([]);
    setParseMessage(null);
    setInputTab("editor");

    if (editingDoc) {
      setTitle(editingDoc.title);
      setProjectId(editingDoc.projectId);
      setFormat(editingDoc.format);
      setAuthor(editingDoc.author);
      setContent(editingDoc.content);
      return;
    }

    const defaultProjectId = projects[0]?.id ?? "";
    setProjectId(defaultProjectId);
    setAuthor("Simulasi Admin IIP");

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
  }, [open, editingDoc, presetMode, projects]);

  const liveScan = useMemo(() => scanForSecrets(content), [content]);
  const allFindings =
    serverFindings.length > 0 ? serverFindings : liveScan.findings;
  const hasSecrets = liveScan.hasSecrets || serverFindings.length > 0;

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
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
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
        error instanceof Error ? error.message : "Terjadi kesalahan saat menyimpan."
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
      subtitle="Mendukung Markdown manual, auto-parser Postman Collection (.json), dan PDF berbasis teks (.pdf)."
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-4">
        {/* Metadata Fields */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label-sm mb-1 block text-[#292A2E]">
              Judul / Nama File
            </label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Payment_API_v2.postman_collection.json"
            />
          </div>

          <div>
            <label className="label-sm mb-1 block text-[#292A2E]">
              Project
            </label>
            <Select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label className="label-sm mb-1 block text-[#292A2E]">
              Format Sumber
            </label>
            <Select
              value={format}
              onChange={(e) => setFormat(e.target.value as DocumentFormat)}
            >
              <option value="markdown">Markdown (.md)</option>
              <option value="postman">Postman Collection (.json)</option>
              <option value="pdf">PDF Berbasis Teks (.pdf)</option>
            </Select>
          </div>

          <div>
            <label className="label-sm mb-1 block text-[#292A2E]">
              Penulis (Dummy)
            </label>
            <Input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Simulasi Admin IIP"
            />
          </div>
        </div>

        {/* Mode Switch + Sample Postman Button */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] pb-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setInputTab("editor")}
              className={`label-sm rounded-full px-3 py-1.5 cursor-pointer ${
                inputTab === "editor"
                  ? "bg-[#1868DB]/10 text-[#1868DB]"
                  : "text-[#292A2E] hover:bg-[#F7F8FA]"
              }`}
            >
              Editor Markdown
            </button>
            <button
              type="button"
              onClick={() => setInputTab("upload")}
              className={`label-sm rounded-full px-3 py-1.5 cursor-pointer ${
                inputTab === "upload"
                  ? "bg-[#1868DB]/10 text-[#1868DB]"
                  : "text-[#292A2E] hover:bg-[#F7F8FA]"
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
            <FileCode className="h-3.5 w-3.5" />
            <span>Muat Contoh Postman JSON</span>
          </Button>
        </div>

        {/* Parse Info Banner */}
        {parseMessage && (
          <div className="rounded-[8px] border border-[#1868DB]/30 bg-[#1868DB]/5 px-3 py-2 text-[13px] text-[#292A2E]">
            {parseMessage}
          </div>
        )}

        {/* Input Body */}
        {inputTab === "upload" ? (
          <div className="flex flex-col items-center justify-center rounded-[8px] border border-dashed border-[#E5E7EB] bg-[#F7F8FA] px-6 py-10 text-center">
            <FileUp className="h-8 w-8 text-[#1868DB]" />
            <p className="label-md mt-3 text-[#292A2E]">
              Pilih file Markdown, Postman Collection JSON, atau PDF
            </p>
            <p className="caption mt-1 text-[#292A2E]/65">
              Maksimum ukuran file 2 MB. File akan diproses otomatis menjadi Markdown terstruktur.
            </p>
            <label className="mt-4 inline-flex h-10 cursor-pointer items-center justify-center rounded-full bg-[#1868DB] px-6 text-[14px] font-medium text-[#FFFFFF] hover:bg-[#1559BC]">
              {isParsingFile ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Memproses file...</span>
                </span>
              ) : (
                <span>Pilih File dari Komputer</span>
              )}
              <input
                type="file"
                accept=".md,.txt,.json,.pdf"
                disabled={isParsingFile}
                onChange={(e) =>
                  handleFileUpload(e.target.files?.[0] ?? null)
                }
                className="hidden"
              />
            </label>
          </div>
        ) : (
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="label-sm text-[#292A2E]">
                Konten Dokumen (Markdown)
              </label>
              <span className="caption text-[#292A2E]/60">
                {content.length.toLocaleString("id-ID")} / 50.000 karakter
              </span>
            </div>
            <textarea
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                setServerFindings([]);
                setServerError(null);
              }}
              rows={12}
              placeholder="Tulis dokumentasi teknis dengan heading ## per bagian atau endpoint..."
              className="w-full rounded-[8px] border border-[#E5E7EB] bg-[#FFFFFF] p-3 font-mono text-[13px] leading-5 text-[#292A2E] placeholder:text-[#292A2E]/45 focus:border-[#1868DB] focus:outline-none"
            />
          </div>
        )}

        {/* Live Zero-Secret Policy Alert */}
        {hasSecrets && (
          <div
            role="alert"
            className="rounded-[8px] border border-[#D04437] bg-[#D04437]/5 p-3"
          >
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#D04437]" />
              <div className="min-w-0 flex-1">
                <p className="label-md text-[#D04437]">
                  Zero-Secret Policy Guardrail: Publikasi Diblokir
                </p>
                <p className="body-sm mt-0.5 text-[#292A2E]">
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
                      className="caption flex flex-wrap items-center gap-1.5 text-[#D04437]"
                    >
                      <span className="font-medium">
                        Baris {finding.line}:
                      </span>
                      <span>{finding.label}</span>
                      <code className="rounded bg-[#FFFFFF] px-1.5 py-0.5 text-[#292A2E]">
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
          <div className="flex items-start gap-2 rounded-[8px] border border-[#D04437] bg-[#D04437]/5 p-3 text-[13px] text-[#D04437]">
            <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#E5E7EB] pt-4">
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
                <Loader2 className="h-4 w-4 animate-spin" />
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
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Memproses &amp; Indexing Qdrant...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>Simpan &amp; Publish</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
