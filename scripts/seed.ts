import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config();

import { getEnvStatus } from "../src/lib/env";
import { resetSandboxData } from "../src/lib/sandbox-service";

async function main() {
  const status = getEnvStatus();
  if (!status.configured) {
    console.error(
      `Gagal: variabel berikut belum diisi di .env.local: ${status.missingEnv.join(", ")}`
    );
    process.exit(1);
  }

  console.log("Menjalankan seed data CARI·IIP ke Neon PostgreSQL & Qdrant Cloud...");
  const result = await resetSandboxData();
  console.log(
    `Selesai! ${result.orgUnits.length} org unit, ${result.projects.length} project/space, ${result.documents.length} dokumen (${result.totalChunksIndexed} chunks terindeks di Qdrant, dokumen Draft tetap terisolasi di PostgreSQL).`
  );
}

main().catch((error) => {
  console.error("Gagal menjalankan seed:", error);
  process.exit(1);
});
