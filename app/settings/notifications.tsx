import { Switch } from "react-native";
import { useMember } from "@/src/state/member-context";
import { ScrollView, Text, View } from "@/src/tw";

export default function NotificationsScreen() {
  const { notificationsEnabled, setNotificationsEnabled } = useMember();
  return (
    <ScrollView className="flex-1 bg-canvas" contentInsetAdjustmentBehavior="automatic" contentContainerClassName="px-5 py-6">
      <View className="flex-row items-center gap-4 rounded-card border border-line bg-white p-5">
        <View className="flex-1">
          <Text className="font-bold text-secondary">Session alerts</Text>
          <Text className="mt-1 text-sm leading-5 text-slate-500">Show an in-app alert when an assigned attendance session becomes active.</Text>
        </View>
        <Switch
          accessibilityLabel="Session alerts"
          value={notificationsEnabled}
          onValueChange={setNotificationsEnabled}
          trackColor={{ false: "#CBD5E1", true: "#99F6E4" }}
          thumbColor={notificationsEnabled ? "#0D9488" : "#F8FAFC"}
        />
      </View>
      <Text className="mt-4 text-sm leading-6 text-slate-500">Push notification delivery will be enabled when the production notification service is connected.</Text>
    </ScrollView>
  );
}
