interface PostmanHeader {
  key?: string;
  value?: string;
  disabled?: boolean;
}

interface PostmanQueryParam {
  key?: string;
  value?: string;
  disabled?: boolean;
  description?: string | { content?: string };
}

interface PostmanUrlObject {
  raw?: string;
  protocol?: string;
  host?: string | string[];
  path?: string | string[];
  query?: PostmanQueryParam[];
}

interface PostmanBody {
  mode?: string;
  raw?: string;
  urlencoded?: Array<{ key?: string; value?: string; disabled?: boolean }>;
  formdata?: Array<{ key?: string; value?: string; type?: string; disabled?: boolean }>;
  graphql?: { query?: string; variables?: string };
}

interface PostmanRequest {
  method?: string;
  header?: PostmanHeader[];
  url?: string | PostmanUrlObject;
  description?: string | { content?: string };
  body?: PostmanBody;
}

interface PostmanItem {
  name?: string;
  description?: string | { content?: string };
  request?: PostmanRequest;
  item?: PostmanItem[];
}

interface PostmanCollection {
  info?: {
    name?: string;
    description?: string | { content?: string };
    schema?: string;
  };
  item?: PostmanItem[];
}

function extractDescription(
  desc: string | { content?: string } | undefined
): string {
  if (!desc) return "";
  if (typeof desc === "string") return desc.trim();
  return (desc.content ?? "").trim();
}

function formatUrl(url: string | PostmanUrlObject | undefined): {
  rawUrl: string;
  queryParams: PostmanQueryParam[];
} {
  if (!url) return { rawUrl: "(tidak ada URL)", queryParams: [] };
  if (typeof url === "string") return { rawUrl: url, queryParams: [] };

  if (url.raw) {
    return {
      rawUrl: url.raw,
      queryParams: (url.query ?? []).filter((q) => !q.disabled),
    };
  }

  const protocol = url.protocol ? `${url.protocol}://` : "https://";
  const host = Array.isArray(url.host) ? url.host.join(".") : url.host ?? "";
  const path = Array.isArray(url.path) ? `/${url.path.join("/")}` : url.path ?? "";
  return {
    rawUrl: `${protocol}${host}${path}` || "(tidak ada URL)",
    queryParams: (url.query ?? []).filter((q) => !q.disabled),
  };
}

function formatBody(body: PostmanBody | undefined): string {
  if (!body || !body.mode) return "";

  if (body.mode === "raw" && body.raw?.trim()) {
    const rawTrimmed = body.raw.trim();
    let formatted = rawTrimmed;
    try {
      formatted = JSON.stringify(JSON.parse(rawTrimmed), null, 2);
      return `**Request Body (JSON):**\n\`\`\`json\n${formatted}\n\`\`\``;
    } catch {
      return `**Request Body (raw):**\n\`\`\`text\n${formatted}\n\`\`\``;
    }
  }

  if (body.mode === "urlencoded" && body.urlencoded?.length) {
    const rows = body.urlencoded
      .filter((item) => !item.disabled && item.key)
      .map((item) => `- \`${item.key}\`: \`${item.value ?? ""}\``);
    if (rows.length > 0) {
      return `**Request Body (x-www-form-urlencoded):**\n${rows.join("\n")}`;
    }
  }

  if (body.mode === "formdata" && body.formdata?.length) {
    const rows = body.formdata
      .filter((item) => !item.disabled && item.key)
      .map((item) => `- \`${item.key}\` (${item.type ?? "text"}): \`${item.value ?? ""}\``);
    if (rows.length > 0) {
      return `**Request Body (form-data):**\n${rows.join("\n")}`;
    }
  }

  if (body.mode === "graphql" && body.graphql?.query) {
    return `**Request Body (GraphQL):**\n\`\`\`graphql\n${body.graphql.query.trim()}\n\`\`\``;
  }

  return "";
}

export interface ParsedPostmanResult {
  title: string;
  markdown: string;
  endpointCount: number;
}

/**
 * Parser Postman Collection v2.0 / v2.1 (mendukung folder bersarang).
 * Mengubah setiap endpoint menjadi blok `## [METHOD] Nama Endpoint` agar 1 endpoint = 1 chunk Qdrant.
 */
export function parsePostmanCollection(input: unknown): ParsedPostmanResult {
  if (!input || typeof input !== "object") {
    throw new Error("Format JSON Postman tidak valid.");
  }

  const collection = input as PostmanCollection;
  if (!Array.isArray(collection.item)) {
    throw new Error(
      "File JSON bukan Postman Collection v2.0/v2.1 yang valid (properti 'item' tidak ditemukan)."
    );
  }

  const title = collection.info?.name?.trim() || "Postman API Collection";
  const collectionDesc = extractDescription(collection.info?.description);
  const endpointBlocks: string[] = [];

  const walkItems = (items: PostmanItem[], folderStack: string[]) => {
    for (const item of items) {
      if (Array.isArray(item.item) && item.item.length > 0 && !item.request) {
        const nextFolder = item.name?.trim()
          ? [...folderStack, item.name.trim()]
          : folderStack;
        walkItems(item.item, nextFolder);
        continue;
      }

      if (item.request) {
        const method = (item.request.method || "GET").toUpperCase();
        const endpointName = item.name?.trim() || "Untitled Endpoint";
        const { rawUrl, queryParams } = formatUrl(item.request.url);
        const description =
          extractDescription(item.request.description) ||
          extractDescription(item.description);

        const activeHeaders = (item.request.header ?? []).filter(
          (h) => !h.disabled && h.key
        );

        const lines: string[] = [`## [${method}] ${endpointName}`];

        if (folderStack.length > 0) {
          lines.push(`**Folder:** ${folderStack.join(" / ")}`);
        }

        lines.push(`**Endpoint:** \`${method} ${rawUrl}\``);

        if (description) {
          lines.push(`\n${description}`);
        }

        if (activeHeaders.length > 0) {
          lines.push("\n**Headers:**");
          for (const header of activeHeaders) {
            lines.push(`- \`${header.key}\`: \`${header.value ?? ""}\``);
          }
        }

        if (queryParams.length > 0) {
          lines.push("\n**Query Parameters:**");
          for (const q of queryParams) {
            const qDesc = extractDescription(q.description);
            lines.push(
              `- \`${q.key}\` = \`${q.value ?? ""}\`${qDesc ? ` — ${qDesc}` : ""}`
            );
          }
        }

        const bodySection = formatBody(item.request.body);
        if (bodySection) {
          lines.push(`\n${bodySection}`);
        }

        endpointBlocks.push(lines.join("\n"));
      } else if (Array.isArray(item.item)) {
        const nextFolder = item.name?.trim()
          ? [...folderStack, item.name.trim()]
          : folderStack;
        walkItems(item.item, nextFolder);
      }
    }
  };

  walkItems(collection.item, []);

  if (endpointBlocks.length === 0) {
    throw new Error("Tidak ada endpoint request yang ditemukan dalam Postman Collection ini.");
  }

  const headerLines = [`# ${title}`];
  if (collectionDesc) {
    headerLines.push(`\n${collectionDesc}`);
  }

  const markdown = `${headerLines.join("\n")}\n\n${endpointBlocks.join("\n\n")}`;

  return {
    title,
    markdown,
    endpointCount: endpointBlocks.length,
  };
}

export const SAMPLE_POSTMAN_COLLECTION: PostmanCollection = {
  info: {
    name: "Merchant Notification & Settlement API (Sandbox Sample)",
    description:
      "Contoh koleksi Postman v2.1 untuk layanan notifikasi merchant dan cek settlement harian di environment staging.",
    schema:
      "https://schema.getpostman.com/json/collection/v2.1.0/collection.json",
  },
  item: [
    {
      name: "Notification",
      item: [
        {
          name: "Send Merchant Timeout Alert",
          request: {
            method: "POST",
            header: [
              { key: "Content-Type", value: "application/json" },
              { key: "Authorization", value: "Bearer <JWT_FROM_AUTH_SERVICE>" },
              { key: "X-Idempotency-Key", value: "notif-timeout-20261213-01" },
            ],
            url: {
              raw: "https://api-stg.internal.co.id/notification/v1/merchant-timeout",
              protocol: "https",
              host: ["api-stg", "internal", "co", "id"],
              path: ["notification", "v1", "merchant-timeout"],
            },
            description:
              "Mengirim notifikasi webhook & email alert otomatis ketika callback merchant mengalami timeout lebih dari 5 detik.",
            body: {
              mode: "raw",
              raw: JSON.stringify(
                {
                  merchant_id: "MRC-88210",
                  transaction_id: "TRX-2026-99102",
                  timeout_ms: 5200,
                  channel: ["WEBHOOK_RETRY", "SLACK_OPS"],
                  retry_attempt: 1,
                },
                null,
                2
              ),
            },
          },
        },
      ],
    },
    {
      name: "Settlement",
      item: [
        {
          name: "Get Daily Settlement Summary",
          request: {
            method: "GET",
            header: [
              { key: "Authorization", value: "Bearer <JWT_FROM_AUTH_SERVICE>" },
            ],
            url: {
              raw: "https://api-stg.internal.co.id/settlement/v1/daily?date=2026-12-13&currency=IDR",
              protocol: "https",
              host: ["api-stg", "internal", "co", "id"],
              path: ["settlement", "v1", "daily"],
              query: [
                { key: "date", value: "2026-12-13", description: "Tanggal settlement (YYYY-MM-DD)" },
                { key: "currency", value: "IDR", description: "Mata uang transaksi" },
              ],
            },
            description:
              "Mengambil ringkasan batch settlement harian per merchant beserta status rekonsiliasi QRIS dan Virtual Account.",
          },
        },
      ],
    },
  ],
};
