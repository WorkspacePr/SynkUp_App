import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import Animated, { ZoomIn } from "react-native-reanimated";
import { Button } from "@/src/components/ui/button";
import { useReducedMotion } from "@/src/hooks/use-reduced-motion";
import { verifyAttendance, type ScanFailure } from "@/src/services/attendance";
import { logger } from "@/src/services/logger";
import { useMember } from "@/src/state/member-context";
import { formatDateTime } from "@/src/utils/date";
import { ScrollView, Text, View } from "@/src/tw";

const failures: Partial<Record<ScanFailure, { title: string; message: string; icon: React.ComponentProps<typeof Ionicons>["name"] }>> & { invalid_qr: { title: string; message: string; icon: React.ComponentProps<typeof Ionicons>["name"] } } = {
  expired: { title: "This QR code has expired", message: "Ask the session manager to display the current code, then scan again.", icon: "time-outline" },
  not_started: { title: "This session hasn’t started", message: "Wait for the manager to open attendance, then scan the current code.", icon: "hourglass-outline" },
  closed: { title: "This session has ended", message: "Attendance is no longer being accepted. Contact the session manager if you need help.", icon: "lock-closed-outline" },
  duplicate: { title: "Attendance already recorded", message: "Your existing record is safe. SynkUp did not create another attendance entry.", icon: "checkmark-done-outline" },
  invalid_qr: { title: "This QR code isn’t valid", message: "Scan the current SynkUp code displayed by the session manager.", icon: "qr-code-outline" },
  wrong_org: { title: "Code belongs to another organisation", message: "Confirm that you’re signed in to the correct SynkUp organisation.", icon: "business-outline" },
  ineligible: { title: "You’re not eligible for this session", message: "This session is limited to members of its assigned audience.", icon: "person-remove-outline" },
  network: { title: "We couldn’t verify attendance", message: "Reconnect and try again. Nothing has been recorded yet.", icon: "cloud-offline-outline" },
  server_error: { title: "SynkUp is temporarily unavailable", message: "We could not confirm your attendance. Please try again when the connection is stable.", icon: "warning-outline" },
};

export default function ScanResultScreen() {
  const params = useLocalSearchParams<{ status?: string; payload?: string; key?: string; recordId?: string }>();
  const [status, setStatus] = useState(params.status ?? "server_error");
  const [loading, setLoading] = useState(false);
  const [resultRecordId, setResultRecordId] = useState(params.recordId);
  const { records, addRecord, isOnline, refresh } = useMember();
  const success = status === "success";
  const failure = success ? null : failures[status as keyof typeof failures] ?? failures.invalid_qr;
  const record = resultRecordId ? records.find((item) => item.id === resultRecordId) : undefined;
  const canRetry = status === "network" || status === "server_error";
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (success && process.env.EXPO_OS === "ios") void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [success]);

  useEffect(() => {
    if (status === "success" || status === "duplicate") void refresh();
  }, [status]);

  async function retry() {
    if (!params.payload || !params.key || !isOnline) {
      setStatus("network");
      return;
    }
    setLoading(true);
    try {
      const result = await verifyAttendance(params.payload, params.key);
      setStatus(result.status);
      if (result.status === "success") { addRecord(result.record); setResultRecordId(result.record.id); }
      else if (result.status === "duplicate") setResultRecordId(result.existingRecordId);
    } catch (error) {
      logger.error(error, { flow: "attendance_retry" });
      setStatus("server_error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView
      className="flex-1 bg-canvas"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerClassName="flex-grow px-6 pb-10 pt-16"
    >
      <View className="flex-1 items-center justify-center py-8">
        <Text className="mb-5 text-sm font-bold uppercase tracking-wider text-brand-700">ATTENDANCE CHECK</Text>
        <Animated.View entering={reducedMotion ? undefined : ZoomIn.duration(300)} className={`mb-7 h-24 w-24 items-center justify-center rounded-full ${success ? "bg-green-50" : status === "expired" || status === "closed" ? "bg-amber-50" : "bg-red-50"}`}>
          <Ionicons name={success ? "checkmark-circle" : failure!.icon} size={52} color={success ? "#15803D" : status === "expired" || status === "closed" ? "#B45309" : "#B91C1C"} />
        </Animated.View>
        <Text accessibilityRole="header" accessibilityLiveRegion="assertive" className="text-center text-3xl font-bold tracking-tight text-secondary">
          {success ? "Attendance recorded" : failure!.title}
        </Text>
        <Text className="mb-8 mt-3 max-w-80 text-center text-base leading-6 text-slate-500">
          {success ? "You have been marked as present." : failure!.message}
        </Text>
        {(success || status === "duplicate") && record ? (
          <View className="w-full rounded-card border border-line bg-white p-5">
            <Text className="border-b border-line pb-4 text-base font-bold leading-6 text-secondary">{record.sessionName}</Text>
            <Text className="mt-4 text-sm text-slate-500">{record.audience}</Text>
            <Text className="mt-2 text-sm font-bold text-success">{formatDateTime(record.confirmedAt)} · {record.status}</Text>
          </View>
        ) : success || status === "duplicate" ? (
          <View accessibilityRole="alert" className="w-full flex-row gap-3 rounded-control bg-amber-50 p-4">
            <Ionicons accessibilityElementsHidden name="information-circle-outline" size={21} color="#B45309" />
            <Text className="flex-1 text-sm leading-5 text-amber-900">
              Check History for your confirmed attendance details.
            </Text>
          </View>
        ) : null}
      </View>

      {canRetry ? (
        <Button label={isOnline ? "Try again safely" : "Waiting for connection"} loading={loading} disabled={!isOnline} onPress={() => void retry()} />
      ) : (
        <Button label={success || status === "duplicate" ? "Done" : "Scan another code"} onPress={() => success || status === "duplicate" ? router.replace("/(tabs)") : router.replace("/scanner")} />
      )}
      {(success || status === "duplicate") && record ? (
        <Button label="View attendance details" variant="secondary" className="mt-3" onPress={() => router.replace({ pathname: "/attendance/[id]", params: { id: record.id } })} />
      ) : (
        <Button label="Return home" variant="secondary" className="mt-3" onPress={() => router.replace("/(tabs)")} />
      )}
    </ScrollView>
  );
}
