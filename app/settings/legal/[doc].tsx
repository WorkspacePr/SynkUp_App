import { Stack, useLocalSearchParams } from "expo-router";
import { ScrollView, Text, View } from "@/src/tw";

const content = {
  privacy: {
    title: "Privacy policy",
    sections: [
      ["Information we use", "SynkUp uses your organisation identity, assigned audiences, session eligibility, and attendance timestamps to provide the attendance service."],
      ["Camera access", "Camera access is used only to scan QR codes. SynkUp does not save photographs or video during attendance scanning."],
      ["Tenant isolation", "Your profile and attendance records are scoped to your organisation and protected by server-side authorisation."],
      ["Your choices", "Contact your organisation administrator to correct account information or ask about retention and access requests."],
    ],
  },
  terms: {
    title: "Terms of use",
    sections: [
      ["Acceptable use", "Use SynkUp only with your own organisation account and only to record your own attendance."],
      ["QR codes", "Do not copy, alter, share, or attempt to reuse attendance QR codes."],
      ["Account security", "Keep your credentials private and report suspected account misuse to your organisation administrator."],
      ["Pilot service", "This MVP is provided for a controlled pilot. Availability and features may change as the service is improved."],
    ],
  },
};

export default function LegalScreen() {
  const { doc } = useLocalSearchParams<{ doc: keyof typeof content }>();
  const page = content[doc] ?? content.privacy;
  return (
    <ScrollView className="flex-1 bg-canvas" contentInsetAdjustmentBehavior="automatic" contentContainerClassName="px-5 py-6">
      <Stack.Screen options={{ title: page.title }} />
      <View className="gap-6 rounded-card border border-line bg-white p-5">
        {page.sections.map(([heading, body]) => (
          <View key={heading}>
            <Text className="text-base font-bold text-secondary">{heading}</Text>
            <Text className="mt-2 text-sm leading-6 text-slate-600">{body}</Text>
          </View>
        ))}
      </View>
      <Text className="mt-4 text-xs leading-5 text-slate-400">Pilot policy summary · Updated 5 August 2026</Text>
    </ScrollView>
  );
}
