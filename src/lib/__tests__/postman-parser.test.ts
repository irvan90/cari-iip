import { describe, expect, it } from "vitest";
import {
  parsePostmanCollection,
  SAMPLE_POSTMAN_COLLECTION,
} from "@/lib/postman-parser";
import { chunkDocument } from "@/lib/chunker";

describe("parsePostmanCollection", () => {
  it("mem-parse folder bersarang v2.1 menjadi Markdown per endpoint", () => {
    const parsed = parsePostmanCollection(SAMPLE_POSTMAN_COLLECTION);
    expect(parsed.endpointCount).toBe(2);
    expect(parsed.markdown).toContain("## [POST] Send Merchant Timeout Alert");
    expect(parsed.markdown).toContain("## [GET] Get Daily Settlement Summary");
    expect(parsed.markdown).toContain("**Folder:** Notification");
    expect(parsed.markdown).toContain("X-Idempotency-Key");

    const chunks = chunkDocument({
      projectName: "Payment Gateway",
      docTitle: "Sample.postman_collection.json",
      docFormat: "postman",
      content: parsed.markdown,
    });

    const endpointChunks = chunks.filter((c) => c.sectionTitle.startsWith("["));
    expect(endpointChunks).toHaveLength(2);
  });

  it("mendukung format URL string sederhana ala Postman v2.0", () => {
    const v20 = {
      info: { name: "Legacy Service" },
      item: [
        {
          name: "Health Check",
          request: {
            method: "GET",
            url: "https://api-stg.internal.co.id/health",
            header: [{ key: "X-Debug", value: "1", disabled: true }],
          },
        },
      ],
    };

    const parsed = parsePostmanCollection(v20);
    expect(parsed.endpointCount).toBe(1);
    expect(parsed.markdown).toContain("## [GET] Health Check");
    expect(parsed.markdown).toContain("https://api-stg.internal.co.id/health");
    expect(parsed.markdown).not.toContain("X-Debug");
  });

  it("menolak objek bukan Postman Collection", () => {
    expect(() => parsePostmanCollection({ foo: "bar" })).toThrow();
  });
});
