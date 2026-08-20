import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "@/src/tw";

export function SettingsHeader({ title }: { title: string }) {
  return (
    <View className="mb-7 flex-row items-center gap-3">
      <Pressable accessibilityLabel="Go back" onPress={() => router.back()} className="h-12 w-12 items-center justify-center rounded-full bg-white">
        <Ionicons name="chevron-back" size={24} color="#1E2938" />
      </Pressable>
      <Text accessibilityRole="header" className="flex-1 text-xl font-bold text-secondary">{title}</Text>
    </View>
  );
}
