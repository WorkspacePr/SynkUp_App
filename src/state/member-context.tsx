import NetInfo from "@react-native-community/netinfo";
import { createContext, use, useEffect, useMemo, useState } from "react";
import type { AttendanceRecord, Session } from "@/src/data/mock";
import { memberApi } from "@/src/services/attendance";
import { useAuth } from "@/src/state/auth-context";
import { logger } from "@/src/services/logger";
import { storage } from "@/src/utils/storage";
import { getSessionState } from "@/src/utils/session";

export type HistoryStatusFilter = "All" | "Present" | "Late" | "Absent";
export type HistoryDateFilter = "All time" | "30 days" | "90 days";
export type HistoryFilters = { query: string; status: HistoryStatusFilter; date: HistoryDateFilter };
const DEFAULT_FILTERS: HistoryFilters = { query: "", status: "All", date: "All time" };

type MemberState = {
  records: AttendanceRecord[];
  sessions: Session[];
  now: number;
  isOnline: boolean;
  isRefreshing: boolean;
  isHydrated: boolean;
  error: string;
  notificationsEnabled: boolean;
  activeSession?: Session;
  sessionAlertVisible: boolean;
  historyFilters: HistoryFilters;
  refresh: () => Promise<void>;
  addRecord: (record: AttendanceRecord) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  dismissSessionAlert: () => void;
  setHistoryFilters: (filters: HistoryFilters) => void;
  clearHistoryFilters: () => void;
};

const MemberContext = createContext<MemberState | null>(null);

export function MemberProvider({ children }: { children: React.ReactNode }) {
  const { member } = useAuth();
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [error, setError] = useState("");
  const [isOnline, setIsOnline] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isHydrated] = useState(true);
  const [notificationsEnabled, setNotifications] = useState(() => storage.get("synkup.notifications", true));
  const [dismissedSessionIds, setDismissedSessionIds] = useState<string[]>(() => storage.get("synkup.dismissed-sessions", []));
  const [historyFilters, setFilters] = useState<HistoryFilters>(() => storage.get("synkup.history-filters", DEFAULT_FILTERS));
  const [now, setNow] = useState(Date.now());

  useEffect(() => NetInfo.addEventListener((state) => {
    setIsOnline(Boolean(state.isConnected && state.isInternetReachable !== false));
  }), []);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => storage.set("synkup.notifications", notificationsEnabled), [notificationsEnabled]);
  useEffect(() => storage.set("synkup.dismissed-sessions", dismissedSessionIds), [dismissedSessionIds]);
  useEffect(() => storage.set("synkup.history-filters", historyFilters), [historyFilters]);

  const activeSession = sessions.find((session) => getSessionState(session, now) === "active");

  useEffect(() => {
    if (member) void refresh();
  }, [member]);

  async function refresh() {
    setIsRefreshing(true);
    try {
      const [dashboard, attendance, preferences] = await Promise.all([memberApi.dashboard(), memberApi.attendance(), memberApi.preferences()]);
      setSessions([...dashboard.active_sessions, ...dashboard.upcoming_sessions, ...(dashboard.recently_ended_session ? [dashboard.recently_ended_session] : [])]);
      setRecords(attendance);
      setNotifications(preferences.session_alerts_enabled);
      setNow(Date.parse(dashboard.server_time) || Date.now());
      setError("");
      logger.info("member_data_refreshed");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to refresh attendance.");
    } finally {
      setIsRefreshing(false);
    }
  }

  function addRecord(record: AttendanceRecord) {
    setRecords((current) => current.some((item) => item.sessionId === record.sessionId) ? current : [record, ...current]);
  }

  function setNotificationsEnabled(enabled: boolean) {
    setNotifications(enabled);
    void memberApi.updatePreferences(enabled).catch((reason) => {
      setNotifications(!enabled);
      setError(reason instanceof Error ? reason.message : "Unable to update alerts.");
    });
  }

  function dismissSessionAlert() {
    if (activeSession) setDismissedSessionIds((ids) => ids.includes(activeSession.id) ? ids : [...ids, activeSession.id]);
  }

  function setHistoryFilters(filters: HistoryFilters) {
    setFilters(filters);
  }

  const value = useMemo(() => ({
    records: member ? records : [],
    sessions: member ? sessions : [],
    error,
    now,
    isOnline,
    isRefreshing,
    isHydrated,
    notificationsEnabled,
    activeSession,
    sessionAlertVisible: Boolean(notificationsEnabled && activeSession && !dismissedSessionIds.includes(activeSession.id)),
    historyFilters,
    refresh,
    addRecord,
    setNotificationsEnabled,
    dismissSessionAlert,
    setHistoryFilters,
    clearHistoryFilters: () => setFilters(DEFAULT_FILTERS),
  }), [member, records, sessions, error, now, isOnline, isRefreshing, isHydrated, notificationsEnabled, activeSession, dismissedSessionIds, historyFilters, dismissSessionAlert]);

  return <MemberContext value={value}>{children}</MemberContext>;
}

export function useMember() {
  const context = use(MemberContext);
  if (!context) throw new Error("useMember must be used inside MemberProvider");
  return context;
}
