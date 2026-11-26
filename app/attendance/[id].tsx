import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import type { AttendanceRecord } from "@/src/data/mock";
import { memberApi } from "@/src/services/attendance";
import { Pressable, ScrollView, Text, View } from "@/src/tw";
import { useMember } from "@/src/state/member-context";
import { formatDateTime } from "@/src/utils/date";

function Row({ label, value, selectable = false }: { label: string; value: string; selectable?: boolean }) {
  return (
    <View className="flex-row justify-between gap-6 border-b border-line py-4">
      <Text className="text-sm text-slate-500">{label}</Text>
      <Text selectable={selectable} className="flex-1 text-right text-sm font-bold text-secondary">{value}</Text>
    </View>
  );
}

export default function AttendanceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { records } = useMember();
  const [detail, setDetail] = useState<AttendanceRecord | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!id) return;
    let active = true;
    void memberApi.record(id).then((value) => { if (active) setDetail(value); }).catch(() => {}).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);
  const record = detail ?? records.find((item) => item.id === id);

  if (!record) {
    return (
      <View className="flex-1 items-center justify-center bg-canvas px-6">
        <Text className="text-xl font-bold text-secondary">{loading ? "Loading record…" : "Record not found"}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace("/(tabs)/history")}
          className="mt-5 min-h-12 justify-center px-4"
        >
          <Text className="font-bold text-brand-600">Return to history</Text>
        </Pressable>
      </View>
    );
  }

  const status = record.status === "Present"
    ? { color: "#15803D", surface: "bg-green-50", icon: "checkmark-circle" as const, description: "Attendance confirmed as present" }
    : record.status === "Late"
      ? { color: "#B45309", surface: "bg-amber-50", icon: "time" as const, description: "Attendance confirmed as late" }
      : { color: "#B91C1C", surface: "bg-red-50", icon: "close-circle" as const, description: "Attendance marked absent" };

  return (
    <ScrollView className="flex-1 bg-canvas" contentInsetAdjustmentBehavior="automatic" contentContainerClassName="px-5 py-6">
      <View accessibilityLabel={status.description} className="mb-6 items-center rounded-card border border-line bg-white p-6">
        <View className={`h-16 w-16 items-center justify-center rounded-full ${status.surface}`}>
          <Ionicons accessibilityElementsHidden importantForAccessibility="no-hide-descendants" name={status.icon} size={34} color={status.color} />
        </View>
        <Text className="mt-4 text-lg font-bold" style={{ color: status.color }}>{record.status}</Text>
        <Text className="mt-1 text-sm text-slate-500">Server-confirmed attendance</Text>
      </View>

      <View className="rounded-card border border-line bg-white px-5">
        <Row label="Session" value={record.sessionName} />
        <Row label="Audience" value={record.audience} />
        <Row label="Confirmed" value={record.confirmedAt ? formatDateTime(record.confirmedAt) : "Not confirmed"} />
        <Row label="Status" value={record.status} />
        <Row label="Session manager" value={record.manager} />
        <Row label="Organisation" value={record.organisation} />
        <Row label="Reference number" value={record.id} selectable />
      </View>

      <View className="mt-5 flex-row gap-3 rounded-control bg-brand-50 p-4">
        <Ionicons accessibilityElementsHidden importantForAccessibility="no-hide-descendants" name="shield-checkmark-outline" size={22} color="#0D9488" />
        <Text className="flex-1 text-sm leading-5 text-brand-700">
          This record was confirmed by the SynkUp server and cannot be edited from the member app.
        </Text>
      </View>
    </ScrollView>
  );
}
