import { Ionicons } from "@expo/vector-icons";
import { ScrollView, Text, View } from "@/src/tw";

const helpItems = [
  ["I can’t find my organisation", "Use the organisation code or institutional email supplied by your administrator."],
  ["My QR code won’t scan", "Increase screen brightness, keep the full code inside the frame, and confirm that the session is active."],
  ["Attendance was rejected", "Read the reason shown by SynkUp. Expired, closed, wrong-organisation, and ineligible scans must be resolved by the session manager."],
  ["I’m offline", "Attendance is online-only for this pilot. Reconnect before scanning; SynkUp will never pretend an offline attempt was recorded."],
];

export default function HelpScreen() {
  return (
    <ScrollView className="flex-1 bg-canvas" contentInsetAdjustmentBehavior="automatic" contentContainerClassName="px-5 py-6">
      <View className="mb-5 flex-row gap-3 rounded-control bg-brand-50 p-4">
        <Ionicons name="help-buoy-outline" size={22} color="#0D9488" />
        <Text className="flex-1 text-sm leading-5 text-brand-700">For account access or attendance corrections, contact your organisation administrator.</Text>
      </View>
      <View className="gap-5 rounded-card border border-line bg-white p-5">
        {helpItems.map(([question, answer]) => (
          <View key={question}>
            <Text className="font-bold text-secondary">{question}</Text>
            <Text className="mt-1 text-sm leading-6 text-slate-600">{answer}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}
