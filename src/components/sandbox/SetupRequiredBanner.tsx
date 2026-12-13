"use client";

import React from "react";
import { AlertCircle, RefreshCw, Terminal } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";

interface SetupRequiredBannerProps {
  missingEnv: string[];
  qdrantStatus: "ready" | "unconfigured" | "error";
  qdrantError?: string;
  onRetry: () => void;
}

export function SetupRequiredBanner({
  missingEnv,
  qdrantStatus,
  qdrantError,
  onRetry,
}: SetupRequiredBannerProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 md:px-8">
      <Card>
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-6 w-6 shrink-0 text-[#1868DB]" />
          <div className="min-w-0 flex-1 space-y-4">
            <div>
              <p className="caption font-mono text-[#1559BC]">
                Konfigurasi Lingkungan Diperlukan
              </p>
              <h1 className="headline-sm mt-1 text-[#292A2E]">
                Lengkapi Kredensial Neon PostgreSQL &amp; Qdrant Cloud
              </h1>
              <p className="body-sm mt-1 text-[#575962]">
                Aplikasi <strong>CARI·IIP (Opsi B)</strong> terhubung langsung ke
                database relasional dan vector engine sungguhan. Isi file{" "}
                <code className="rounded bg-[#F7F8FA] px-1.5 py-0.5 text-[12px]">
                  .env.local
                </code>{" "}
                lalu jalankan inisialisasi di bawah ini.
              </p>
            </div>

            {missingEnv.length > 0 && (
              <div className="rounded-[8px] border border-[#E5E7EB] bg-[#F7F8FA] p-3">
                <p className="label-sm text-[#292A2E]">
                  Variabel yang masih kosong atau placeholder di <code>.env.local</code>:
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {missingEnv.map((envKey) => (
                    <Chip key={envKey} variant="error">
                      {envKey}
                    </Chip>
                  ))}
                </div>
              </div>
            )}

            {qdrantStatus === "error" && qdrantError && (
              <div className="rounded-[8px] border border-[#D04437]/40 bg-[#FEF2F1] p-3">
                <p className="label-sm text-[#B42318]">Status Qdrant Cloud</p>
                <p className="body-sm mt-1 text-[#292A2E]">{qdrantError}</p>
              </div>
            )}

            <div className="rounded-[8px] border border-[#E5E7EB] bg-[#292A2E] p-4 text-[#FFFFFF]">
              <div className="flex items-center gap-2 text-[13px] font-medium">
                <Terminal className="h-4 w-4 text-[#1868DB]" />
                <span>Jalankan di terminal setelah mengisi .env.local:</span>
              </div>
              <pre className="mt-2 overflow-x-auto text-[12.5px] leading-6 text-[#FFFFFF]/90">
                {`pnpm db:push\npnpm qdrant:setup\npnpm seed`}
              </pre>
            </div>

            <div className="flex justify-end">
              <Button variant="primary" onClick={onRetry}>
                <RefreshCw className="h-4 w-4" />
                <span>Muat Ulang Koneksi</span>
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
