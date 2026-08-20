import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Button } from "@/src/components/ui/button";
import { ScrollView, Text, View } from "@/src/tw";

export default function NotFoundScreen() {
  return (
    <ScrollView
      className="flex-1 bg-canvas"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerClassName="flex-grow items-center justify-center gap-5 px-6 py-10"
    >
      <View className="h-20 w-20 items-center justify-center rounded-full bg-brand-50">
        <Ionicons name="compass-outline" size={38} color="#0D9488" />
      </View>
      <View className="items-center gap-2">
        <Text accessibilityRole="header" className="text-center text-3xl font-bold text-secondary">This page isn’t available</Text>
        <Text className="max-w-80 text-center text-base leading-6 text-slate-500">
          The link may be incomplete or expired. Return to SynkUp and try again.
        </Text>
      </View>
      <Button label="Return to sign in" className="mt-3 w-full" onPress={() => router.replace("/sign-in")} />
    </ScrollView>
  );
}
