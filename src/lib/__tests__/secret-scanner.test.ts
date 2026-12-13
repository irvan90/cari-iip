import { describe, expect, it } from "vitest";
import { scanForSecrets } from "@/lib/secret-scanner";
import { SEED_DOCUMENTS } from "@/lib/seed-data";

describe("scanForSecrets (Zero-Secret Policy Guardrail)", () => {
  it("mendeteksi password=, passwd:, dan pwd= literal", () => {
    const result = scanForSecrets(
      `password=rahasia123\npasswd: supersecret\npwd="myPass99"`
    );
    expect(result.hasSecrets).toBe(true);
    expect(result.findings.length).toBeGreaterThanOrEqual(3);
    expect(result.findings[0].maskedMatch).not.toContain("rahasia123");
  });

  it("mendeteksi api_key, secret_key, client_secret, dan access_token", () => {
    const result = scanForSecrets(
      `api_key=abc123456789\nclient_secret: "xyzSecret991"\n"access_token": "tok_live_987654321"`
    );
    expect(result.hasSecrets).toBe(true);
    expect(result.findings.length).toBe(3);
  });

  it("mendeteksi token sk-... dan hardcoded Bearer token", () => {
    const result = scanForSecrets(
      `OPENAI_KEY=sk-proj-1234567890abcdef123456\nAuthorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.payload`
    );
    expect(result.hasSecrets).toBe(true);
    expect(result.findings.some((f) => f.rule === "sk_token")).toBe(true);
    expect(result.findings.some((f) => f.rule === "bearer_token")).toBe(true);
  });

  it("mendeteksi blok private key dan database URI berpassword", () => {
    const result = scanForSecrets(
      `-----BEGIN RSA PRIVATE KEY-----\nDATABASE_URL=postgresql://admin:RahasiaKu99@db.internal:5432/prod`
    );
    expect(result.hasSecrets).toBe(true);
    expect(result.findings.some((f) => f.rule === "private_key_block")).toBe(true);
    expect(result.findings.some((f) => f.rule === "database_uri")).toBe(true);
  });

  it("mengabaikan placeholder aman (<...>, ${...}, {{...}})", () => {
    const safeContent = `
password=<VAULT_PASSWORD>
WEBHOOK_SIGNING_SECRET=\${WEBHOOK_SECRET}
Authorization: Bearer <JWT_FROM_AUTH_SERVICE>
DATABASE_URL=postgresql://<DB_USER>:<DB_PASSWORD>@localhost:5432/payment_stg
"client_secret": "<CLIENT_SECRET_FROM_VAULT>"
`;
    const result = scanForSecrets(safeContent);
    expect(result.hasSecrets).toBe(false);
    expect(result.findings).toHaveLength(0);
  });

  it("memastikan seluruh 6 dokumen seed lolos Zero-Secret Policy", () => {
    for (const doc of SEED_DOCUMENTS) {
      const result = scanForSecrets(doc.content);
      expect(result.hasSecrets, `Seed doc ${doc.id} harus bersih`).toBe(false);
    }
  });
});
