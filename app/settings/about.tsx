import Constants from "expo-constants";
import { ScrollView, Text, View } from "@/src/tw";

export default function AboutScreen() {
  const version = Constants.expoConfig?.version ?? "1.0.0";
  return (
    <ScrollView className="flex-1 bg-canvas" contentInsetAdjustmentBehavior="automatic" contentContainerClassName="px-5 py-6">
      <View className="rounded-card border border-line bg-white p-5">
        <Text className="text-lg font-bold text-secondary">SynkUp Member</Text>
        <Text selectable className="mt-2 text-sm text-slate-500">Version {version} · Expo SDK 54</Text>
        <View className="my-5 h-px bg-line" />
        <Text className="font-bold text-secondary">Update information</Text>
        <Text className="mt-2 text-sm leading-6 text-slate-600">
          You’re using the current pilot version. Production releases will use the app store’s standard update process.
        </Text>
      </View>
    </ScrollView>
  );
}
