"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Eye,
  FileCode,
  FileText,
  FolderPlus,
  Loader2,
  Lock,
  Pencil,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Modal } from "@/components/ui/Modal";
import type {
  DocumentRecord,
  ProjectRecord,
  UserRole,
} from "@/lib/types";

interface KnowledgeBaseViewProps {
  projects: ProjectRecord[];
  documents: DocumentRecord[];
  role: UserRole;
  onCreateDocument: () => void;
  onCreateProject: () => void;
  onEditDocument: (doc: DocumentRecord) => void;
  onOpenDocument: (docId: string) => void;
  onToggleStatus: (doc: DocumentRecord) => Promise<void>;
  onDeleteDocument: (docId: string) => Promise<void>;
  highlightedDocId?: string | null;
}

export function KnowledgeBaseView({
  projects,
  documents,
  role,
  onCreateDocument,
  onCreateProject,
  onEditDocument,
  onOpenDocument,
  onToggleStatus,
  onDeleteDocument,
  highlightedDocId,
}: KnowledgeBaseViewProps) {
  const [filterProjectId, setFilterProjectId] = useState<string>("all");
  const [syncingDocId, setSyncingDocId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DocumentRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const projectMap = useMemo(
    () => new Map(projects.map((p) => [p.id, p])),
    [projects]
  );

  const visibleDocuments = useMemo(() => {
    return documents.filter((doc) => {
      if (role === "viewer" && doc.status === "draft") return false;
      if (filterProjectId !== "all" && doc.projectId !== filterProjectId) {
        return false;
      }
      return true;
    });
  }, [documents, role, filterProjectId]);

  const handleToggle = async (doc: DocumentRecord) => {
    setSyncingDocId(doc.id);
    try {
      await onToggleStatus(doc);
    } finally {
      setSyncingDocId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await onDeleteDocument(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 md:px-8 md:py-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E5E7EB] pb-5">
        <div>
          <h1 className="headline-sm text-[#292A2E]">
            Knowledge Base &amp; Governance
          </h1>
          <p className="body-sm mt-1 text-[#292A2E]/75">
            {role === "admin"
              ? "Kelola dokumen lintas project, parsing Postman JSON / PDF, serta sinkronisasi nyata status Draft dan Published ke Qdrant."
              : "Mode Member / Viewer (Read-Only): hanya menampilkan dokumen berstatus Published."}
          </p>
        </div>

        {role === "admin" ? (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={onCreateProject}>
              <FolderPlus className="h-4 w-4" />
              <span>Tambah Project</span>
            </Button>
            <Button variant="primary" onClick={onCreateDocument}>
              <Plus className="h-4 w-4" />
              <span>Tambah Dokumen</span>
            </Button>
          </div>
        ) : (
          <Chip variant="neutral">
            <Lock className="h-3.5 w-3.5" />
            <span>Akses Read-Only (Viewer)</span>
          </Chip>
        )}
      </div>

      {/* Project Filter Chips */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setFilterProjectId("all")}
          className={`label-sm rounded-full border px-3 py-1.5 transition-colors cursor-pointer ${
            filterProjectId === "all"
              ? "border-[#1868DB] bg-[#1868DB]/10 text-[#1868DB]"
              : "border-[#E5E7EB] bg-[#F7F8FA] text-[#292A2E] hover:border-[#1868DB]/50"
          }`}
        >
          Semua Project
        </button>
        {projects.map((project) => (
          <button
            key={project.id}
            type="button"
            onClick={() => setFilterProjectId(project.id)}
            className={`label-sm rounded-full border px-3 py-1.5 transition-colors cursor-pointer ${
              filterProjectId === project.id
                ? "border-[#1868DB] bg-[#1868DB]/10 text-[#1868DB]"
                : "border-[#E5E7EB] bg-[#F7F8FA] text-[#292A2E] hover:border-[#1868DB]/50"
            }`}
          >
            {project.name}
          </button>
        ))}
      </div>

      {/* Document List */}
      {visibleDocuments.length === 0 ? (
        <Card muted>
          <p className="body-sm text-[#292A2E]/75">
            Belum ada dokumen yang dapat ditampilkan pada filter project ini.
          </p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visibleDocuments.map((doc) => {
            const project = projectMap.get(doc.projectId);
            const isDraft = doc.status === "draft";
            const isSyncing = syncingDocId === doc.id;
            const isHighlighted = highlightedDocId === doc.id;

            return (
              <Card
                key={doc.id}
                className={`flex flex-col justify-between gap-4 ${
                  isHighlighted
                    ? "border-[#1868DB] ring-2 ring-[#1868DB]/20"
                    : isDraft
                    ? "bg-[#F7F8FA]"
                    : "bg-[#FFFFFF]"
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Chip variant="neutral">
                        {project?.name ?? doc.projectId}
                      </Chip>
                      <Chip variant="outline">
                        {doc.format === "postman" ? (
                          <FileCode className="h-3.5 w-3.5 text-[#1868DB]" />
                        ) : (
                          <FileText className="h-3.5 w-3.5 text-[#292A2E]/70" />
                        )}
                        <span>
                          {doc.format === "postman"
                            ? "Postman JSON"
                            : doc.format === "pdf"
                            ? "PDF"
                            : "Markdown"}
                        </span>
                      </Chip>
                    </div>

                    {isDraft ? (
                      <Chip variant="outline">
                        <Lock className="h-3 w-3" />
                        <span>Draft · Postgres Only</span>
                      </Chip>
                    ) : (
                      <Chip variant="primary">
                        <span>Published · {doc.chunkCount} chunks di Qdrant</span>
                      </Chip>
                    )}
                  </div>

                  <h2 className="label-lg mt-3 text-[#292A2E]">{doc.title}</h2>
                  <p className="caption mt-1 text-[#292A2E]/65">
                    Penulis: {doc.author} · Diperbarui{" "}
                    {new Date(doc.updatedAt).toLocaleString("id-ID", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                  <p className="body-sm mt-2 line-clamp-2 text-[#292A2E]/75">
                    {doc.content.replace(/[#`*>\n]+/g, " ").slice(0, 160)}...
                  </p>
                </div>

                {/* Card Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E7EB] pt-3">
                  <Button
                    variant="tertiary"
                    size="compact"
                    onClick={() => onOpenDocument(doc.id)}
                    className="border border-[#E5E7EB]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Buka</span>
                  </Button>

                  {role === "admin" && (
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        variant="tertiary"
                        size="compact"
                        onClick={() => onEditDocument(doc)}
                        disabled={isSyncing}
                        className="border border-[#E5E7EB]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </Button>

                      <Button
                        variant={isDraft ? "primary" : "secondary"}
                        size="compact"
                        onClick={() => handleToggle(doc)}
                        disabled={isSyncing}
                      >
                        {isSyncing ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>Sync...</span>
                          </>
                        ) : isDraft ? (
                          <>
                            <Send className="h-3.5 w-3.5" />
                            <span>Publish</span>
                          </>
                        ) : (
                          <>
                            <Lock className="h-3.5 w-3.5" />
                            <span>Tarik ke Draft</span>
                          </>
                        )}
                      </Button>

                      <Button
                        variant="tertiary"
                        size="compact"
                        onClick={() => setDeleteTarget(doc)}
                        disabled={isSyncing}
                        className="text-[#D04437] hover:bg-[#D04437]/10"
                        title="Hapus dokumen permanen"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => !isDeleting && setDeleteTarget(null)}
        title="Hapus Dokumen Permanen"
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-[8px] border border-[#D04437]/40 bg-[#D04437]/5 p-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D04437]" />
            <div className="body-sm text-[#292A2E]">
              Dokumen{" "}
              <span className="font-medium">{deleteTarget?.title}</span> akan
              dihapus dari Neon PostgreSQL dan seluruh point vektornya akan
              dihapus dari Qdrant Cloud.
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              variant="tertiary"
              onClick={() => setDeleteTarget(null)}
              disabled={isDeleting}
            >
              Batal
            </Button>
            <Button
              variant="danger"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Menghapus..." : "Hapus Permanen"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
