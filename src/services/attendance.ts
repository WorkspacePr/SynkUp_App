import type { AttendanceRecord } from "@/src/data/mock";
import { attendanceRecords, currentUser, sessions } from "@/src/data/mock";

export type ScanFailure =
  | "expired"
  | "not_started"
  | "closed"
  | "duplicate"
  | "invalid_qr"
  | "wrong_org"
  | "ineligible"
  | "network"
  | "server_error";

export type ScanResponse =
  | { status: "success"; record: AttendanceRecord }
  | { status: ScanFailure; existingRecordId?: string };

const resultsByKey = new Map<string, ScanResponse>();
const transientAttempts = new Map<string, number>();

function statusFromPayload(payload: string): ScanFailure | "success" {
  const statuses: Array<ScanFailure | "success"> = [
    "expired", "not_started", "closed", "duplicate", "invalid_qr",
    "wrong_org", "ineligible", "network", "server_error", "success",
  ];
  return statuses.find((status) => payload.toLowerCase().includes(status)) ?? "success";
}

export async function verifyAttendance(payload: string, idempotencyKey: string): Promise<ScanResponse> {
  const previous = resultsByKey.get(idempotencyKey);
  if (previous && previous.status !== "network" && previous.status !== "server_error") return previous;

  await new Promise((resolve) => setTimeout(resolve, 850));
  let status = statusFromPayload(payload);
  if (status === "network" || status === "server_error") {
    const attempts = transientAttempts.get(idempotencyKey) ?? 0;
    transientAttempts.set(idempotencyKey, attempts + 1);
    if (attempts > 0) status = "success";
  }

  if (status === "duplicate") {
    const response: ScanResponse = { status, existingRecordId: attendanceRecords[0].id };
    resultsByKey.set(idempotencyKey, response);
    return response;
  }

  if (status !== "success") {
    const response: ScanResponse = { status };
    resultsByKey.set(idempotencyKey, response);
    return response;
  }

  const session = sessions[0];
  const record: AttendanceRecord = {
    id: `ATT-${idempotencyKey.slice(-16).toUpperCase()}`,
    sessionId: session.id,
    sessionName: session.name,
    audience: session.audience,
    confirmedAt: new Date().toISOString(),
    status: "Present",
    manager: session.manager,
    organisation: currentUser.organisation,
  };
  const response: ScanResponse = { status: "success", record };
  resultsByKey.set(idempotencyKey, response);
  return response;
}

export function createIdempotencyKey(payload: string) {
  let hash = 0;
  for (let index = 0; index < payload.length; index += 1) {
    hash = (hash * 31 + payload.charCodeAt(index)) >>> 0;
  }
  return `scan-${currentUser.identifier}-${hash.toString(16)}`;
}
