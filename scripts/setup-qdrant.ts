import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config();

import { getEnvStatus } from "../src/lib/env";
import { COLLECTION_NAME, ensureCollection } from "../src/lib/qdrant";

async function main() {
  const status = getEnvStatus();
  if (!status.hasQdrantUrl || !status.hasQdrantApiKey) {
    console.error(
      "Gagal: QDRANT_URL atau QDRANT_API_KEY belum diisi di .env.local."
    );
    process.exit(1);
  }

  console.log(`Menyiapkan Qdrant collection '${COLLECTION_NAME}' + payload indexes...`);
  await ensureCollection();
  console.log(
    `Selesai! Collection '${COLLECTION_NAME}' (dense: 384 Cosine + bm25: idf) dan index (docId, projectId, status, ownerUnitId, visibilityLevel, allowedUnitIds) siap digunakan.`
  );
}

main().catch((error) => {
  console.error("Gagal menyiapkan Qdrant collection:", error);
  process.exit(1);
});
