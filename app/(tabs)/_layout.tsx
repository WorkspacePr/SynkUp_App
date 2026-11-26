import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useWindowDimensions } from "react-native";

export default function TabLayout() {
  const { fontScale } = useWindowDimensions();
  const largeText = fontScale >= 1.4;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#0f766e",
        tabBarInactiveTintColor: "#718096",
        tabBarStyle: { height: largeText ? 84 : 72, paddingTop: 7, paddingBottom: largeText ? 12 : 9, borderTopColor: "#dfe9e6" },
        tabBarLabelStyle: { fontSize: largeText ? 13 : 12, fontWeight: "700" },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home", tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" color={typeof color === "string" ? color : undefined} size={size} /> }} />
      <Tabs.Screen name="history" options={{ title: "History", tabBarIcon: ({ color, size }) => <Ionicons name="time-outline" color={typeof color === "string" ? color : undefined} size={size} /> }} />
      <Tabs.Screen name="profile" options={{ title: "Profile", tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" color={typeof color === "string" ? color : undefined} size={size} /> }} />
    </Tabs>
  );
}
