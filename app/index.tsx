import { Redirect } from "expo-router";
import { View } from "@/src/tw";
import { useAuth } from "@/src/state/auth-context";

export default function Index() {
  const { member, isHydrated } = useAuth();
  if (!isHydrated) return <View className="flex-1 bg-canvas" />;
  return <Redirect href={member ? "/(tabs)" : "/sign-in"} />;
}
