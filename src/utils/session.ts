import type { Session } from "@/src/data/mock";

export type SessionState = "active" | "upcoming" | "ended";

export function getSessionState(session: Session, at = Date.now()): SessionState {
  if (session.state) return session.state;
  const starts = new Date(session.startsAt).getTime();
  const ends = new Date(session.endsAt).getTime();
  if (at < starts) return "upcoming";
  if (at <= ends) return "active";
  return "ended";
}

export function sessionCountdown(session: Session, at = Date.now()) {
  const state = getSessionState(session, at);
  const target = state === "upcoming" ? new Date(session.startsAt).getTime() : new Date(session.endsAt).getTime();
  const minutes = Math.max(0, Math.ceil((target - at) / 60000));
  if (minutes < 60) return `${state === "upcoming" ? "Starts" : "Ends"} in ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  return `${state === "upcoming" ? "Starts" : "Ends"} in ${hours}h${remaining ? ` ${remaining}m` : ""}`;
}
