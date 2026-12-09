import fs from "fs";
import path from "path";

export type SecurityEventType =
  | "auth_failure"
  | "auth_success"
  | "rate_limited"
  | "rbac_denied"
  | "privilege_escalation_attempt"
  | "invalid_signature"
  | "payment_replay_blocked"
  | "upload_rejected"
  | "prompt_injection_flagged"
  | "csrf_blocked";

export interface SecurityEvent {
  timestamp: string;
  type: SecurityEventType;
  ip?: string;
  userId?: string;
  path?: string;
  detail: string;
}

const LOG_DIR = path.join(process.cwd(), ".data");
const LOG_PATH = path.join(LOG_DIR, "security-events.log");

export function logSecurityEvent(
  event: Omit<SecurityEvent, "timestamp">
): void {
  const entry: SecurityEvent = {
    timestamp: new Date().toISOString(),
    ...event,
    detail: event.detail.slice(0, 300),
  };

  try {
    if (!fs.existsSync(LOG_DIR)) {
      fs.mkdirSync(LOG_DIR, { recursive: true });
    }
    fs.appendFileSync(LOG_PATH, `${JSON.stringify(entry)}\n`, "utf8");
  } catch {
    // Avoid crashing request flow if log filesystem is read-only (e.g. serverless)
  }

  console.warn(
    `[SECURITY:${entry.type}] path=${entry.path || "-"} user=${entry.userId || "anon"} ip=${entry.ip || "-"} detail=${entry.detail}`
  );
}
