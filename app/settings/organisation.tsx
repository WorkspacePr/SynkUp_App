import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/src/state/auth-context";
import { ScrollView, Text, View } from "@/src/tw";

export default function OrganisationScreen() {
  const { member } = useAuth();
  return (
    <ScrollView className="flex-1 bg-canvas" contentInsetAdjustmentBehavior="automatic" contentContainerClassName="px-5 py-6">
      <View className="items-center rounded-card border border-line bg-white p-6">
        <View className="h-16 w-16 items-center justify-center rounded-2xl bg-brand-50">
          <Ionicons name="school-outline" size={30} color="#0D9488" />
        </View>
        <Text className="mt-4 text-xl font-bold text-secondary">{member?.organization.name ?? "Organisation"}</Text>
        <Text selectable className="mt-1 text-sm font-semibold text-slate-500">Organisation code: {member?.organization.subdomain ?? ""}</Text>
      </View>
      <View className="mt-5 rounded-control bg-brand-50 p-4">
        <Text className="text-sm leading-6 text-brand-700">
          Your account and attendance records are isolated to this organisation. Sign out to change organisation.
        </Text>
      </View>
    </ScrollView>
  );
}
