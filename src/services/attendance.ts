import type { AttendanceRecord, Session } from "@/src/data/mock";
import { ApiError, apiRequest } from "@/src/services/api/client";
import { tokenStore } from "@/src/services/auth/token-store";

export type ScanFailure = "expired" | "not_started" | "closed" | "duplicate" | "invalid_qr" | "wrong_org" | "ineligible" | "network" | "server_error" | "idempotency_conflict";
export type ScanResponse = { status: "success"; record: AttendanceRecord } | { status: ScanFailure; existingRecordId?: string };
export type Dashboard = { server_time: string; active_sessions: Session[]; upcoming_sessions: Session[]; recently_ended_session: Session | null; latest_record: AttendanceRecord | null };
export type OrganisationInfo = { name: string; code?: string; supportEmail?: string | null; units?: { id: number; name: string }[]; audiences?: { id: number; name: string }[] };
type ApiRecord = Omit<AttendanceRecord, "confirmedAt"> & { confirmedAt: string | null };
type Page = { results: ApiRecord[]; next: string | null };
const normalizeRecord = (record: ApiRecord): AttendanceRecord => ({ ...record, confirmedAt: record.confirmedAt ?? "" });

async function authorized<T>(path: string, init: RequestInit = {}): Promise<T> {
  const tokens = await tokenStore.get();
  if (!tokens) throw new ApiError("Your session has expired. Please sign in again.", 401);
  return apiRequest<T>(path, { ...init, headers: { Authorization: `Bearer ${tokens.access}`, ...init.headers } });
}

export const memberApi = {
  dashboard: () => authorized<Dashboard>("/api/member/dashboard/"),
  attendance: async () => {
    const records: AttendanceRecord[] = [];
    for (let page = 1; page <= 20; page++) {
      const result = await authorized<Page>(`/api/member/attendance/?page=${page}&page_size=100`);
      records.push(...result.results.map(normalizeRecord));
      if (!result.next) break;
    }
    return records;
  },
  record: async (id: string) => normalizeRecord(await authorized<ApiRecord>(`/api/member/attendance/${encodeURIComponent(id)}/`)),
  organisation: () => authorized<OrganisationInfo>("/api/member/organisation/"),
  preferences: () => authorized<{ session_alerts_enabled: boolean }>("/api/member/preferences/"),
  updatePreferences: (enabled: boolean) => authorized<{ session_alerts_enabled: boolean }>("/api/member/preferences/", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ session_alerts_enabled: enabled }) }),
};

export async function verifyAttendance(payload: string, idempotencyKey: string): Promise<ScanResponse> {
  try {
    const result = await authorized<ScanResponse>("/api/member/attendance/scan/", { method: "POST", headers: { "Content-Type": "application/json", "Idempotency-Key": idempotencyKey }, body: JSON.stringify({ payload }) });
    return result.status === "success" ? { ...result, record: normalizeRecord(result.record) } : result;
  } catch (error) {
    if (error instanceof ApiError) {
      if (error.status === 0 || error.status === 503 || error.status === 429) return { status: error.status === 0 ? "network" : "server_error" };
      const code = error.code?.toLowerCase();
      const failures: ScanFailure[] = ["expired", "not_started", "closed", "duplicate", "invalid_qr", "wrong_org", "ineligible", "idempotency_conflict"];
      if (code && failures.includes(code as ScanFailure)) return { status: code as ScanFailure, existingRecordId: error.existingRecordId };
    }
    throw error;
  }
}

export function createIdempotencyKey() {
  return `scan-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}
