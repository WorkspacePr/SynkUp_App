import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Pressable, Text, View } from "@/src/tw";

export function AppHeader({ destination, onBack }: { destination: string; onBack?: () => void }) {
  const { top } = useSafeAreaInsets();

  return (
    <View className="bg-canvas px-5 pb-3" style={{ paddingTop: top + 8 }}>
      <View className="min-h-12 flex-row items-center">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Back from ${destination}`}
          onPress={onBack ?? (() => router.canGoBack() ? router.back() : router.replace("/(tabs)"))}
          className="h-12 w-12 items-center justify-center rounded-control border border-line bg-white active:opacity-60"
        >
          <Ionicons name="arrow-back" size={23} color="#1E2938" />
        </Pressable>
        <View className="ml-3 flex-1 flex-row items-center gap-2">
          <View className="h-2 w-2 rounded-full bg-brand-500" />
          <Text className="text-sm font-bold tracking-wide text-secondary">SynkUp</Text>
        </View>
        <Text numberOfLines={1} className="max-w-[42%] text-right text-xs font-semibold text-slate-500">{destination}</Text>
      </View>
    </View>
  );
}
