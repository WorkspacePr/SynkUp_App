import { Ionicons } from "@expo/vector-icons";
import Constants from "expo-constants";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Modal } from "react-native";
import { Button } from "@/src/components/ui/button";
import { ScreenHeading } from "@/src/components/ui/screen-section";
import { useAuth } from "@/src/state/auth-context";
import { Pressable, ScrollView, Text, View } from "@/src/tw";

function MenuRow({ icon, label, value, onPress }: { icon: React.ComponentProps<typeof Ionicons>["name"]; label: string; value?: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="min-h-[64px] flex-row items-center gap-3 border-b border-line py-3 active:opacity-60">
      <View className="h-10 w-10 items-center justify-center rounded-xl bg-brand-50">
        <Ionicons name={icon} size={20} color="#0D9488" />
      </View>
      <Text className="flex-1 text-base font-semibold text-secondary">{label}</Text>
      {value ? <Text className="max-w-[35%] text-right text-sm text-slate-500">{value}</Text> : null}
      <Ionicons name="chevron-forward" size={19} color="#94A3B8" />
    </Pressable>
  );
}

export default function ProfileScreen() {
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [refreshError, setRefreshError] = useState("");
  const version = Constants.expoConfig?.version ?? "1.0.0";
  const { member, refreshMember, signOut } = useAuth();

  useEffect(() => { void refreshMember().catch((reason) => setRefreshError(reason instanceof Error ? reason.message : "Could not refresh your profile.")); }, [refreshMember]);
  const initials = `${member?.user.first_name?.[0] ?? ""}${member?.user.last_name?.[0] ?? ""}` || "?";

  return (
    <>
      <ScrollView className="flex-1 bg-canvas" contentInsetAdjustmentBehavior="automatic" contentContainerClassName="px-5 pb-8 pt-14">
        <ScreenHeading eyebrow="Your account" title="Profile" description="Your membership and account settings in one place." />
        <View className="my-6 flex-row items-center gap-4 rounded-card bg-secondary p-6">
          <View className="h-16 w-16 items-center justify-center rounded-full bg-brand-500">
            <Text className="text-xl font-bold text-white">{initials}</Text>
          </View>
          <View className="min-w-0 flex-1">
            <Text className="text-xl font-bold text-white">{member ? `${member.user.first_name} ${member.user.last_name}` : "Loading profile…"}</Text>
            <Text selectable className="mt-1 text-sm text-slate-200">{member?.user.email ?? ""}</Text>
            <Text numberOfLines={1} className="mt-2 text-sm font-bold text-emerald-200">{member?.organization.name ?? ""}</Text>
          </View>
        </View>
        {refreshError ? <Text accessibilityRole="alert" className="mb-4 text-sm font-semibold text-red-700">{refreshError}</Text> : null}

        <Text className="mb-3 text-sm font-bold text-secondary">Membership & security</Text>
        <View className="mb-5 rounded-card border border-line bg-white px-4">
          <MenuRow icon="business-outline" label="Organisation information" onPress={() => router.push("/settings/organisation")} />
          <MenuRow icon="key-outline" label="Change password" onPress={() => router.push("/settings/change-password")} />
          <MenuRow icon="notifications-outline" label="Notifications" onPress={() => router.push("/settings/notifications")} />
        </View>

        <Text className="mb-3 text-sm font-bold text-secondary">Support & information</Text>
        <View className="mb-5 rounded-card border border-line bg-white px-4">
          <MenuRow icon="shield-checkmark-outline" label="Privacy policy" onPress={() => router.push({ pathname: "/settings/legal/[doc]", params: { doc: "privacy" } })} />
          <MenuRow icon="document-text-outline" label="Terms of use" onPress={() => router.push({ pathname: "/settings/legal/[doc]", params: { doc: "terms" } })} />
          <MenuRow icon="help-buoy-outline" label="Help and support" onPress={() => router.push("/settings/help")} />
          <MenuRow icon="information-circle-outline" label="App version" value={version} onPress={() => router.push("/settings/about")} />
        </View>

        <Button label="Sign out" variant="danger" onPress={() => setConfirmSignOut(true)} />
      </ScrollView>

      <Modal visible={confirmSignOut} transparent animationType="fade" onRequestClose={() => setConfirmSignOut(false)}>
        <View className="flex-1 justify-end bg-black/50">
          <View accessibilityViewIsModal className="rounded-t-card bg-white px-6 pb-10 pt-7">
            <View className="mb-5 h-12 w-12 items-center justify-center rounded-2xl bg-red-50">
              <Ionicons name="log-out-outline" size={24} color="#B91C1C" />
            </View>
            <Text accessibilityRole="header" className="text-2xl font-bold text-secondary">Sign out of SynkUp?</Text>
            <Text className="mb-7 mt-2 text-base leading-6 text-slate-500">You’ll need to sign in again before marking attendance.</Text>
            <Button label="Sign out securely" variant="danger" onPress={() => { setConfirmSignOut(false); void signOut().finally(() => router.replace("/sign-in")); }} />
            <Button label="Cancel" variant="secondary" className="mt-3" onPress={() => setConfirmSignOut(false)} />
          </View>
        </View>
      </Modal>
    </>
  );
}
