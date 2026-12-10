import "../global.css";
import { router, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import { AppErrorBoundary } from "@/src/components/reliability/app-error-boundary";
import { AppHeader } from "@/src/components/ui/app-header";
import { MemberProvider } from "@/src/state/member-context";
import { AuthProvider } from "@/src/state/auth-context";
import { useReducedMotion } from "@/src/hooks/use-reduced-motion";

export const unstable_settings = {
  initialRouteName: "index",
};

export default function RootLayout() {
  const reducedMotion = useReducedMotion();
  return (
    <>
      <AppErrorBoundary>
        <AuthProvider>
        <MemberProvider>
          <Stack screenOptions={{ headerShown: false, animation: reducedMotion ? "none" : "fade", header: ({ options, navigation }) => <AppHeader destination={options.title ?? "Back"} onBack={() => navigation.canGoBack() ? navigation.goBack() : router.replace("/(tabs)" )} /> }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="sign-in" />
            <Stack.Screen name="account-restricted" options={{ headerShown: true, title: "Account access", headerBackVisible: false }} />
            <Stack.Screen name="invite" options={{ headerShown: true, title: "Accept invitation" }} />
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="attendance/[id]" options={{ headerShown: true, title: "Attendance details", headerBackTitle: "History" }} />
            <Stack.Screen name="settings/organisation" options={{ headerShown: true, title: "Organisation" }} />
            <Stack.Screen name="settings/change-password" options={{ headerShown: true, title: "Change password" }} />
            <Stack.Screen name="settings/notifications" options={{ headerShown: true, title: "Notifications" }} />
            <Stack.Screen name="settings/help" options={{ headerShown: true, title: "Help and support" }} />
            <Stack.Screen name="settings/about" options={{ headerShown: true, title: "About SynkUp" }} />
            <Stack.Screen name="settings/legal/[doc]" options={{ headerShown: true, title: "Legal" }} />
            <Stack.Screen name="forgot-password" options={{ headerShown: true, title: "Reset password" }} />
            <Stack.Screen name="reset-password" options={{ headerShown: true, title: "Choose a new password" }} />
            <Stack.Screen
              name="history-filters"
              options={{
                presentation: "formSheet",
                title: "Filter attendance",
                sheetGrabberVisible: true,
                sheetAllowedDetents: [0.82, 1],
                sheetExpandsWhenScrolledToEdge: true,
                sheetInitialDetentIndex: 0,
                contentStyle: { backgroundColor: "#F8FAFC" },
              }}
            />
          </Stack>
        </MemberProvider>
        </AuthProvider>
      </AppErrorBoundary>
      <StatusBar style="dark" />
    </>
  );
}
