import type { AttendanceRecord } from "@/src/data/mock";

export const attendanceStatusStyle = {
  Present: {
    surface: "bg-green-50",
    text: "text-success",
    icon: "checkmark-circle" as const,
    color: "#15803D",
    description: "Attendance confirmed as present",
  },
  Late: {
    surface: "bg-amber-50",
    text: "text-warning",
    icon: "time" as const,
    color: "#B45309",
    description: "Attendance confirmed as late",
  },
  Absent: {
    surface: "bg-red-50",
    text: "text-red-700",
    icon: "close-circle" as const,
    color: "#B91C1C",
    description: "Attendance marked absent",
  },
} satisfies Record<AttendanceRecord["status"], object>;
