export type AttendanceStatus = "Present" | "Late" | "Absent";

export type AttendanceRecord = {
  id: string;
  sessionId: string;
  sessionName: string;
  audience: string;
  confirmedAt: string;
  status: AttendanceStatus;
  manager: string;
  organisation: string;
};

export type Session = {
  id: string;
  name: string;
  audience: string;
  manager: string;
  startsAt: string;
  endsAt: string;
  state?: "active" | "upcoming" | "ended";
};

export const currentUser = {
  firstName: "Amara",
  lastName: "Johnson",
  email: "amara.j@greenfield.edu",
  identifier: "GFU/2026/0142",
  organisation: "Greenfield University",
  organisationCode: "GFU",
  supportEmail: "synkup-support@greenfield.edu",
  role: "User",
};

const now = Date.now();

export const sessions: Session[] = [
  {
    id: "SES-GFU-CSC401-ACTIVE",
    name: "CSC 401 – Software Engineering",
    audience: "Computer Science 401",
    manager: "Dr. Samuel Okoro",
    startsAt: new Date(now - 15 * 60 * 1000).toISOString(),
    endsAt: new Date(now + 60 * 60 * 1000).toISOString(),
  },
  {
    id: "SES-GFU-CSC409-UPCOMING",
    name: "CSC 409 – Artificial Intelligence",
    audience: "Computer Science 401",
    manager: "Dr. Ada Nwosu",
    startsAt: new Date(now + 24 * 60 * 60 * 1000).toISOString(),
    endsAt: new Date(now + 25.5 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: "SES-GFU-CSC405-ENDED",
    name: "CSC 405 – Human Computer Interaction",
    audience: "Computer Science 401",
    manager: "Dr. Ada Nwosu",
    startsAt: new Date(now - 3 * 60 * 60 * 1000).toISOString(),
    endsAt: new Date(now - 1.5 * 60 * 60 * 1000).toISOString(),
  },
];

export const attendanceRecords: AttendanceRecord[] = [
  {
    id: "ATT-GFU-20260803-0903-0142",
    sessionId: "SES-GFU-CSC401-20260803",
    sessionName: "CSC 401 – Software Engineering",
    audience: "Computer Science 401",
    confirmedAt: "2026-08-03T09:03:00+01:00",
    status: "Present",
    manager: "Dr. Samuel Okoro",
    organisation: "Greenfield University",
  },
  {
    id: "ATT-GFU-20260729-1105-0142",
    sessionId: "SES-GFU-CSC405-20260729",
    sessionName: "CSC 405 – Human Computer Interaction",
    audience: "Computer Science 401",
    confirmedAt: "2026-07-29T11:05:00+01:00",
    status: "Present",
    manager: "Dr. Ada Nwosu",
    organisation: "Greenfield University",
  },
  {
    id: "ATT-GFU-20260722-0811-0142",
    sessionId: "SES-GFU-CSC407-20260722",
    sessionName: "CSC 407 – Database Systems",
    audience: "Computer Science 401",
    confirmedAt: "2026-07-22T08:11:00+01:00",
    status: "Late",
    manager: "Prof. Tunde Bello",
    organisation: "Greenfield University",
  },
  {
    id: "ATT-GFU-20260618-1000-0142",
    sessionId: "SES-GFU-MTH411-20260618",
    sessionName: "MTH 411 – Numerical Analysis",
    audience: "Computer Science 401",
    confirmedAt: "2026-06-18T10:00:00+01:00",
    status: "Present",
    manager: "Dr. Kemi Ajayi",
    organisation: "Greenfield University",
  },
];
