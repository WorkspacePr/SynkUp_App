import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import type { AttendanceRecord } from "@/src/data/mock";
import { formatDateTime } from "@/src/utils/date";
import { Pressable, Text, View } from "@/src/tw";

function HighlightedTitle({ value, query }: { value: string; query?: string }) {
  if (!query?.trim())
    return (
      <Text className="flex-1 text-base font-bold leading-6 text-ink">
        {value}
      </Text>
    );
  const index = value.toLowerCase().indexOf(query.trim().toLowerCase());
  if (index < 0)
    return (
      <Text className="flex-1 text-base font-bold leading-6 text-ink">
        {value}
      </Text>
    );
  return (
    <Text className="flex-1 text-base font-bold leading-6 text-ink">
      {value.slice(0, index)}
      <Text className="bg-brand-100 text-brand-700">
        {value.slice(index, index + query.trim().length)}
      </Text>
      {value.slice(index + query.trim().length)}
    </Text>
  );
}

export function RecordCard({
  record,
  highlightQuery,
}: {
  record: AttendanceRecord;
  highlightQuery?: string;
}) {
  const status =
    record.status === "Present"
      ? {
          surface: "bg-green-50",
          text: "text-success",
          icon: "checkmark-circle" as const,
          color: "#15803D",
        }
      : record.status === "Late"
        ? {
            surface: "bg-amber-50",
            text: "text-warning",
            icon: "time" as const,
            color: "#B45309",
          }
        : {
            surface: "bg-red-50",
            text: "text-red-700",
            icon: "close-circle" as const,
            color: "#B91C1C",
          };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${record.sessionName}, ${record.status}, ${record.confirmedAt ? formatDateTime(record.confirmedAt) : "Not confirmed"}`}
      onPress={() =>
        router.push({ pathname: "/attendance/[id]", params: { id: record.id } })
      }
      className="min-h-22 flex-row items-center gap-3 rounded-control border border-line bg-white p-4 active:opacity-70"
      style={{ borderCurve: "continuous" }}
    >
      <View
        className={`h-11 w-11 items-center justify-center rounded-full ${status.surface}`}
      >
        <Ionicons
          accessibilityElementsHidden
          name={status.icon}
          size={21}
          color={status.color}
        />
      </View>
      <View className="flex-1">
        <View className="flex-row items-start gap-2">
          <HighlightedTitle value={record.sessionName} query={highlightQuery} />
        </View>
        <Text className="mt-1.5 text-sm text-slate-500">
          {record.confirmedAt ? formatDateTime(record.confirmedAt) : "Not confirmed"}
        </Text>
      </View>
      <Text className={`text-xs font-bold ${status.text}`}>
        {record.status}
      </Text>
      <Ionicons
        accessibilityElementsHidden
        name="chevron-forward"
        size={18}
        color="#94A3B8"
      />
    </Pressable>
  );
}
