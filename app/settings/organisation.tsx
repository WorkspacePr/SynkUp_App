import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { memberApi, type OrganisationInfo } from "@/src/services/attendance";
import { useAuth } from "@/src/state/auth-context";
import { ScrollView, Text, View } from "@/src/tw";

export default function OrganisationScreen() {
  const { member } = useAuth();
  const [info, setInfo] = useState<OrganisationInfo | null>(null);
  const [error, setError] = useState("");
  useFocusEffect(useCallback(() => {
    let mounted = true;
    void memberApi.organisation().then((result) => { if (mounted) { setInfo(result); setError(""); } })
      .catch((reason) => { if (mounted) setError(reason instanceof Error ? reason.message : "Unable to load organisation details."); });
    return () => { mounted = false; };
  }, [member?.organization.organization_id]));
  return (
    <ScrollView className="flex-1 bg-canvas" contentInsetAdjustmentBehavior="automatic" contentContainerClassName="px-5 py-6">
      <View className="items-center rounded-card border border-line bg-white p-6">
        <View className="h-16 w-16 items-center justify-center rounded-2xl bg-brand-50">
          <Ionicons name="school-outline" size={30} color="#0D9488" />
        </View>
        <Text className="mt-4 text-xl font-bold text-secondary">{info?.name ?? member?.organization.name ?? "Organisation"}</Text>
        <Text selectable className="mt-1 text-sm font-semibold text-slate-500">Organisation code: {info?.code ?? member?.organization.subdomain ?? ""}</Text>
      </View>
      {error ? <Text accessibilityRole="alert" className="mt-4 text-sm text-red-700">{error}</Text> : null}
      <View className="mt-5 rounded-card border border-line bg-white p-5">
        <Text className="text-lg font-bold text-secondary">Your unit</Text>
        {info?.units?.length ? info.units.map((unit) => <Text key={unit.id} className="mt-3 text-base text-slate-700">{unit.name}</Text>) : <Text className="mt-3 text-sm text-slate-500">Unit details are not available yet.</Text>}
      </View>
      <View className="mt-5 rounded-card border border-line bg-white p-5">
        <Text className="text-lg font-bold text-secondary">Your audiences</Text>
        {info?.audiences?.length ? info.audiences.map((audience) => <Text key={audience.id} className="mt-3 text-base text-slate-700">{audience.name}</Text>) : <Text className="mt-3 text-sm text-slate-500">Audience details are not available yet.</Text>}
      </View>
      {info?.supportEmail ? <View className="mt-5 rounded-card border border-line bg-white p-5"><Text className="text-lg font-bold text-secondary">Support</Text><Text selectable className="mt-3 text-base text-slate-700">{info.supportEmail}</Text></View> : null}
      <View className="mt-5 rounded-control bg-brand-50 p-4">
        <Text className="text-sm leading-6 text-brand-700">
          Your account and attendance records are isolated to this organisation. Sign out to change organisation.
        </Text>
      </View>
    </ScrollView>
  );
}
