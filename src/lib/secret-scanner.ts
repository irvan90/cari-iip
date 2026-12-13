import type { SecretFinding, SecretScanResult } from "@/lib/types";

const PLACEHOLDER_VALUE_REGEX =
  /^(<[^>]+>|\$\{[^}]+\}|\{\{[^}]+\}\}|\[[^\]]+\]|<.*>|\*{3,}|x{3,}|changeme|your[_-].*|example[_-].*|placeholder|null|undefined|""|'')$/i;

function isPlaceholderValue(raw: string): boolean {
  const cleaned = raw.trim().replace(/^["'`]|["'`,;]+$/g, "").trim();
  if (!cleaned) return true;
  if (PLACEHOLDER_VALUE_REGEX.test(cleaned)) return true;
  if (cleaned.startsWith("<") && cleaned.endsWith(">")) return true;
  if (cleaned.startsWith("${") && cleaned.endsWith("}")) return true;
  if (cleaned.startsWith("{{") && cleaned.endsWith("}}")) return true;
  return false;
}

function maskSecret(value: string): string {
  const trimmed = value.trim();
  if (trimmed.length <= 6) {
    return "***";
  }
  return `${trimmed.slice(0, 3)}${"*".repeat(Math.min(8, trimmed.length - 4))}${trimmed.slice(-2)}`;
}

/**
 * Zero-Secret Policy Guardrail (FR-05).
 * Berjalan identik di browser (real-time warning) dan server API (HTTP 422 enforcement).
 */
export function scanForSecrets(content: string): SecretScanResult {
  if (!content) {
    return { hasSecrets: false, findings: [] };
  }

  const findings: SecretFinding[] = [];
  const lines = content.split(/\r?\n/);

  const passwordRegex =
    /(?:["']?(?:password|passwd|pwd)["']?\s*(?:=|:)\s*)(["'`][^"'`\r\n]+["'`]|[^\s,;}"'`]+)/gi;

  const keyTokenRegex =
    /(?:["']?(?:api_key|apikey|secret_key|client_secret|access_token|auth_token|private_key)["']?\s*(?:=|:)\s*)(["'`][^"'`\r\n]+["'`]|[^\s,;}"'`]+)/gi;

  const skTokenRegex = /\b(sk-(?:live-|test-|proj-)?[A-Za-z0-9_-]{16,})\b/g;

  const bearerRegex = /\bBearer\s+([^\s"'`,;<>]+(?:\.[^\s"'`,;<>]+)*)/gi;

  const privateKeyBlockRegex = /-----BEGIN\s+[A-Z0-9\s]*PRIVATE KEY-----/g;

  const dbUriRegex =
    /\b((?:postgres|postgresql|mysql|mariadb|mongodb(?:\+srv)?|redis):\/\/[^:\s<>"']+:)([^@\s"']+)(@[^\s"'`]+)/gi;

  lines.forEach((lineText, idx) => {
    const lineNumber = idx + 1;
    const seenOnLine = new Set<string>();

    const pushFinding = (rule: string, label: string, maskedMatch: string) => {
      const dedupKey = `${lineNumber}:${rule}:${maskedMatch}`;
      if (seenOnLine.has(dedupKey)) return;
      seenOnLine.add(dedupKey);
      findings.push({
        line: lineNumber,
        rule,
        label,
        maskedMatch,
      });
    };

    // 1. Password assignments
    for (const match of lineText.matchAll(passwordRegex)) {
      const rawVal = match[1] ?? "";
      if (!isPlaceholderValue(rawVal)) {
        const keyPart = match[0].slice(0, match[0].length - rawVal.length).trim();
        pushFinding(
          "password_literal",
          "Terdeteksi pola password hardcoded",
          `${keyPart} ${maskSecret(rawVal.replace(/^["'`]|["'`]$/g, ""))}`
        );
      }
    }

    // 2. API Key / Secret Key / Client Secret / Access Token assignments
    for (const match of lineText.matchAll(keyTokenRegex)) {
      const rawVal = match[1] ?? "";
      if (!isPlaceholderValue(rawVal)) {
        const keyPart = match[0].slice(0, match[0].length - rawVal.length).trim();
        pushFinding(
          "credential_key",
          "Terdeteksi pola API key / secret token",
          `${keyPart} ${maskSecret(rawVal.replace(/^["'`]|["'`]$/g, ""))}`
        );
      }
    }

    // 3. sk-... secret tokens
    for (const match of lineText.matchAll(skTokenRegex)) {
      const token = match[1] ?? "";
      pushFinding("sk_token", "Terdeteksi token berformat sk-...", maskSecret(token));
    }

    // 4. Hardcoded Bearer tokens
    for (const match of lineText.matchAll(bearerRegex)) {
      const token = match[1] ?? "";
      if (
        !isPlaceholderValue(token) &&
        token.length >= 20 &&
        !/^[A-Z0-9_<>-]+$/.test(token)
      ) {
        pushFinding(
          "bearer_token",
          "Terdeteksi hardcoded Bearer token",
          `Bearer ${maskSecret(token)}`
        );
      }
    }

    // 5. Private Key PEM block
    for (const match of lineText.matchAll(privateKeyBlockRegex)) {
      pushFinding(
        "private_key_block",
        "Terdeteksi blok Private Key",
        match[0]
      );
    }

    // 6. Database URI with embedded password
    for (const match of lineText.matchAll(dbUriRegex)) {
      const prefix = match[1] ?? "";
      const passwordPart = match[2] ?? "";
      const suffix = match[3] ?? "";
      if (!isPlaceholderValue(passwordPart)) {
        pushFinding(
          "database_uri",
          "Terdeteksi Database Connection URI dengan password",
          `${prefix}${maskSecret(passwordPart)}${suffix}`
        );
      }
    }
  });

  return {
    hasSecrets: findings.length > 0,
    findings,
  };
}
