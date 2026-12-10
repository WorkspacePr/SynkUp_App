import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect } from "react";
import { RefreshControl, useWindowDimensions } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { RecordCard } from "@/src/components/attendance/record-card";
import { HomeSkeleton } from "@/src/components/ui/skeleton";
import type { Session } from "@/src/data/mock";
import { useAuth } from "@/src/state/auth-context";
import { useReducedMotion } from "@/src/hooks/use-reduced-motion";
import { useMember } from "@/src/state/member-context";
import { formatTime } from "@/src/utils/date";
import { getSessionState, sessionCountdown } from "@/src/utils/session";
import { Pressable, ScrollView, Text, View } from "@/src/tw";

function SessionMeta({ session }: { session: Session }) {
  return (
    <View className="flex-row flex-wrap gap-x-4 gap-y-2">
      <View className="flex-row items-center gap-1.5">
        <Ionicons accessibilityElementsHidden name="time-outline" size={16} color="#64748B" />
        <Text className="text-sm font-semibold text-slate-600">{formatTime(session.startsAt)} – {formatTime(session.endsAt)}</Text>
      </View>
      <View className="flex-row items-center gap-1.5">
        <Ionicons accessibilityElementsHidden name="person-outline" size={16} color="#64748B" />
        <Text className="text-sm font-semibold text-slate-600">{session.manager}</Text>
      </View>
    </View>
  );
}

function greetingFor(date: Date) {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function HomeScreen() {
  const { member } = useAuth();
  const {
    records,
    error,
    sessions,
    now,
    isOnline,
    isRefreshing,
    refresh,
    notificationsEnabled,
    sessionAlertVisible,
    dismissSessionAlert,
  } = useMember();
  const { fontScale } = useWindowDimensions();
  const largeText = fontScale >= 1.6;
  const reducedMotion = useReducedMotion();
  const orderedSessions = [...sessions].sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());
  const activeSession = orderedSessions.find((item) => getSessionState(item, now) === "active");
  const upcomingSessions = orderedSessions.filter((item) => getSessionState(item, now) === "upcoming");
  const primarySession = activeSession ?? upcomingSessions[0];
  const additionalUpcoming = activeSession ? upcomingSessions.slice(0, 2) : upcomingSessions.slice(1, 3);
  const recentlyEnded = orderedSessions
    .filter((item) => getSessionState(item, now) === "ended" && now - new Date(item.endsAt).getTime() < 2 * 60 * 60 * 1000)
    .sort((a, b) => new Date(b.endsAt).getTime() - new Date(a.endsAt).getTime())[0];
  const orderedRecords = [...records].sort((a, b) => new Date(b.confirmedAt).getTime() - new Date(a.confirmedAt).getTime());
  const present = orderedRecords.filter((item) => item.status === "Present").length;
  const late = orderedRecords.filter((item) => item.status === "Late").length;
  const absent = orderedRecords.filter((item) => item.status === "Absent").length;
  const attendanceRate = orderedRecords.length ? Math.round(((present + late) / orderedRecords.length) * 100) : 0;
  const latestRecord = orderedRecords[0];
  const activeRecord = activeSession && orderedRecords.find((record) => String(record.sessionId) === String(activeSession.id) && (record.status === "Present" || record.status === "Late"));

  useFocusEffect(useCallback(() => {
    if (!member) return;
    void refresh();
    const timer = setInterval(() => { void refresh(); }, 30000);
    return () => clearInterval(timer);
  }, [member?.user.user_id]));

  useEffect(() => {
    if (!sessionAlertVisible) return;
    const timer = setTimeout(dismissSessionAlert, 6000);
    return () => clearTimeout(timer);
  }, [dismissSessionAlert, sessionAlertVisible]);

  function openScanner() {
    if (process.env.EXPO_OS === "ios") void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push("/scanner");
  }

  return (
    <ScrollView
      className="flex-1 bg-canvas"
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={refresh} tintColor="#0D9488" colors={["#0D9488"]} />}
      contentContainerClassName="gap-6 px-5 pb-10 pt-14"
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-3">
          <View className="h-12 w-12 items-center justify-center rounded-control border border-line bg-white">
            <Image source={require("@/assets/images/synkup-logo.png")} contentFit="contain" style={{ width: 36, height: 36 }} accessibilityLabel="SynkUp" />
          </View>
          <View>
            <Text className="text-sm font-semibold text-slate-500">{greetingFor(new Date(now))}</Text>
            <Text accessibilityRole="header" className="text-2xl font-bold text-secondary">{member?.user.first_name ?? "there"}</Text>
          </View>
        </View>
        <View accessibilityLabel={isOnline ? "Online" : "Offline"} className={`h-11 w-11 items-center justify-center rounded-full ${isOnline ? "bg-brand-50" : "bg-red-50"}`}>
          <Ionicons name={isOnline ? "cloud-done-outline" : "cloud-offline-outline"} size={21} color={isOnline ? "#0D9488" : "#B91C1C"} />
        </View>
      </View>

      {!isOnline ? (
        <View accessibilityRole="alert" className="flex-row gap-3 rounded-control bg-secondary p-4">
          <Ionicons accessibilityElementsHidden name="cloud-offline-outline" size={22} color="white" />
          <Text className="flex-1 text-sm leading-5 text-white">Attendance needs an internet connection. Reconnect before scanning.</Text>
        </View>
      ) : null}
      {error ? <Text accessibilityRole="alert" className="text-sm font-semibold text-red-700">{error}</Text> : null}

      {notificationsEnabled && activeSession && !activeRecord && sessionAlertVisible ? (
        <Animated.View entering={reducedMotion ? undefined : FadeInDown.duration(250)} accessibilityRole="alert" className="flex-row items-center gap-3 rounded-control border border-brand-100 bg-brand-50 p-4">
          <View className="h-10 w-10 items-center justify-center rounded-full bg-white">
            <Ionicons accessibilityElementsHidden name="notifications" size={20} color="#0D9488" />
          </View>
          <View className="flex-1">
            <Text className="font-bold text-secondary">Attendance is open</Text>
            <Text numberOfLines={1} className="mt-0.5 text-sm text-slate-600">{activeSession.name}</Text>
          </View>
          <Pressable accessibilityLabel="Dismiss notification" onPress={dismissSessionAlert} className="h-11 w-11 items-center justify-center active:opacity-60">
            <Ionicons name="close" size={20} color="#64748B" />
          </Pressable>
        </Animated.View>
      ) : null}

      <View className="gap-1">
        <Text className="text-sm font-bold uppercase tracking-wider text-brand-700">YOUR SESSIONS</Text>
        <Text accessibilityRole="header" className="text-2xl font-bold text-secondary">{activeSession ? "Happening now" : "Coming up"}</Text>
      </View>

      {isRefreshing && !sessions.length && !error ? <HomeSkeleton /> : primarySession ? (
        <View className={`overflow-hidden rounded-card border p-6 ${activeSession ? "border-brand-100 bg-white" : "border-line bg-white"}`} style={{ borderCurve: "continuous", boxShadow: "0 8px 24px rgba(30, 41, 56, 0.07)" }}>
          <View className="flex-row items-center justify-between">
            <View className={`rounded-full px-3 py-1.5 ${activeSession ? "bg-brand-500" : "bg-slate-100"}`}>
              <Text className={`text-xs font-bold uppercase tracking-wider ${activeSession ? "text-white" : "text-slate-600"}`}>{activeSession ? "Active now" : "Upcoming"}</Text>
            </View>
            <Text className={`text-sm font-bold ${activeSession ? "text-brand-700" : "text-slate-500"}`}>{sessionCountdown(primarySession, now)}</Text>
          </View>
          <Text selectable className="mt-6 text-[25px] font-bold leading-8 text-secondary">{primarySession.name}</Text>
          <Text className="mt-1.5 text-sm text-slate-500">{primarySession.audience}</Text>
          <View className="my-5 h-px bg-line" />
          <SessionMeta session={primarySession} />
          {activeSession && activeRecord ? (
            <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: "/attendance/[id]", params: { id: activeRecord.id } })} className="mt-5 min-h-14 flex-row items-center justify-center gap-2 rounded-control bg-green-50 px-4 active:opacity-70">
              <Ionicons accessibilityElementsHidden name="checkmark-circle" size={22} color="#15803D" />
              <Text className="text-base font-bold text-green-800">Attendance recorded · View details</Text>
            </Pressable>
          ) : activeSession ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isOnline ? "Scan attendance QR code" : "Scanner unavailable while offline"}
              disabled={!isOnline}
              onPress={openScanner}
              className={`mt-5 min-h-14 flex-row items-center justify-center gap-2 rounded-control ${isOnline ? "bg-secondary active:opacity-80" : "bg-slate-300"}`}
            >
              <Ionicons accessibilityElementsHidden name="qr-code-outline" size={21} color="white" />
              <Text className="text-base font-bold text-white">Scan attendance</Text>
            </Pressable>
          ) : (
            <View className="mt-5 flex-row items-center gap-2 rounded-control bg-brand-50 px-4 py-3">
              <Ionicons accessibilityElementsHidden name="notifications-outline" size={18} color="#0D9488" />
              <Text className="flex-1 text-sm font-semibold text-brand-700">We’ll alert you when attendance opens.</Text>
            </View>
          )}
        </View>
      ) : (
        <View className="items-center rounded-card border border-dashed border-line bg-white p-7">
          <Ionicons accessibilityElementsHidden name="calendar-outline" size={34} color="#94A3B8" />
          <Text className="mt-4 text-lg font-bold text-secondary">Nothing scheduled</Text>
          <Text className="mt-2 text-center text-sm leading-5 text-slate-500">Assigned sessions will appear here when they are scheduled.</Text>
        </View>
      )}

      {additionalUpcoming.length ? (
        <View className="gap-3">
          <Text className="text-lg font-bold text-secondary">Next sessions</Text>
          <View className="overflow-hidden rounded-card border border-line bg-white px-4">
            {additionalUpcoming.map((session, index) => (
              <View key={session.id} className={`flex-row items-center gap-3 py-4 ${index ? "border-t border-line" : ""}`}>
                <View className="h-11 w-11 items-center justify-center rounded-full bg-brand-50">
                  <Ionicons accessibilityElementsHidden name="calendar-outline" size={20} color="#0D9488" />
                </View>
                <View className="min-w-0 flex-1">
                  <Text numberOfLines={largeText ? 2 : 1} className="font-bold text-secondary">{session.name}</Text>
                  <Text className="mt-1 text-sm text-slate-500">{sessionCountdown(session, now)} · {formatTime(session.startsAt)}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {recentlyEnded && !activeSession ? (
        <View className="flex-row items-center gap-3 rounded-control bg-slate-100 p-4">
          <View className="h-10 w-10 items-center justify-center rounded-full bg-white">
            <Ionicons accessibilityElementsHidden name="checkmark-done-outline" size={20} color="#64748B" />
          </View>
          <View className="flex-1">
            <Text className="font-bold text-secondary">Session ended</Text>
            <Text numberOfLines={1} className="mt-0.5 text-sm text-slate-500">{recentlyEnded.name}</Text>
          </View>
        </View>
      ) : null}

      <View className="gap-3">
        <View className="flex-row items-center justify-between">
          <Text className="text-lg font-bold text-secondary">Attendance summary</Text>
          <Pressable accessibilityRole="button" onPress={() => router.push("/(tabs)/history")} className="min-h-11 justify-center px-1 active:opacity-60">
            <Text className="font-bold text-brand-700">View history</Text>
          </Pressable>
        </View>
        <View className="rounded-card border border-line bg-white p-5">
          <View className="flex-row items-end justify-between">
            <View>
              <Text className="text-sm text-slate-500">Recorded attendance</Text>
              <Text style={{ fontVariant: ["tabular-nums"] }} className="mt-1 text-3xl font-bold text-secondary">{attendanceRate}%</Text>
            </View>
            <View className="rounded-full bg-brand-50 px-3 py-2">
              <Text className="text-xs font-bold text-brand-700">{orderedRecords.length} records</Text>
            </View>
          </View>
          <View className="my-4 h-2 overflow-hidden rounded-full bg-slate-100">
            <View className="h-full rounded-full bg-brand-500" style={{ width: `${attendanceRate}%` }} />
          </View>
          <View className={largeText ? "gap-3" : "flex-row"}>
            {[["Present", present, "text-green-700"], ["Late", late, "text-amber-700"], ["Absent", absent, "text-red-700"]].map(([label, value, color], index) => (
              <View key={String(label)} className={largeText ? "flex-row items-center justify-between rounded-control bg-slate-50 px-4 py-3" : `flex-1 ${index ? "border-l border-line pl-4" : ""}`}>
                <Text style={{ fontVariant: ["tabular-nums"] }} className={`text-xl font-bold ${color}`}>{String(value)}</Text>
                <Text className={largeText ? "text-sm text-slate-500" : "mt-0.5 text-xs text-slate-500"}>{String(label)}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      <View className="gap-3">
        <Text className="text-lg font-bold text-secondary">Latest record</Text>
        {latestRecord ? (
          <RecordCard record={latestRecord} />
        ) : (
          <View className="rounded-card border border-dashed border-line bg-white p-6">
            <Text className="text-center font-bold text-secondary">Your first confirmed attendance will appear here.</Text>
          </View>
        )}
      </View>
    </ScrollView>
  );
}
