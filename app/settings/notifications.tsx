import { Ionicons } from "@expo/vector-icons";
import { ScreenHeading, SurfaceCard } from "@/src/components/ui/screen-section";
import { Toggle } from "@/src/components/ui/toggle";
import { useMember } from "@/src/state/member-context";
import { ScrollView, Text, View } from "@/src/tw";

export default function NotificationsScreen() {
  const { notificationsEnabled, setNotificationsEnabled } = useMember();
  return (
    <ScrollView className="flex-1 bg-canvas" contentInsetAdjustmentBehavior="automatic" contentContainerClassName="px-5 pb-10 pt-7">
      <ScreenHeading eyebrow="Preferences" title="Notifications" description="Choose how SynkUp alerts you when attendance opens." className="mb-6" />
      <SurfaceCard className="flex-row items-center gap-4">
        <View className="h-12 w-12 items-center justify-center rounded-control bg-brand-50"><Ionicons name="notifications-outline" size={23} color="#0D9488" /></View>
        <View className="flex-1">
          <Text className="font-bold text-secondary">Session alerts</Text>
          <Text className="mt-1 text-sm leading-5 text-slate-500">Show an in-app alert when an assigned attendance session becomes active.</Text>
        </View>
        <Toggle label="Session alerts" value={notificationsEnabled} onValueChange={setNotificationsEnabled} />
      </SurfaceCard>
      <View className="mt-5 flex-row gap-3 rounded-control bg-brand-50 p-4"><Ionicons name="information-circle-outline" size={21} color="#0D9488" /><Text className="flex-1 text-sm leading-5 text-brand-700">These alerts appear while you are using SynkUp. Phone push notifications are not available yet.</Text></View>
    </ScrollView>
  );
}
