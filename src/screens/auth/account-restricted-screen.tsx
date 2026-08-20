import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Linking } from "react-native";
import { Button } from "@/src/components/ui/button";
import { currentUser } from "@/src/data/mock";
import { formatDateTime } from "@/src/utils/date";
import { Pressable, ScrollView, Text, View } from "@/src/tw";

type AccountRestriction = "suspended" | "disabled" | "setup-required" | "restricted";

const restrictionContent = {
  suspended: {
    eyebrow: "TEMPORARY RESTRICTION",
    title: "Your account is suspended",
    message: "You can’t sign in or record attendance while this restriction is active.",
    icon: "time-outline" as const,
    iconColor: "#B45309",
    iconSurface: "bg-amber-50",
    badge: "bg-amber-50 text-amber-800",
  },
  disabled: {
    eyebrow: "ACCESS REMOVED",
    title: "Your account is disabled",
    message: "Your organisation has disabled access to this SynkUp account.",
    icon: "lock-closed-outline" as const,
    iconColor: "#B91C1C",
    iconSurface: "bg-red-50",
    badge: "bg-red-50 text-red-800",
  },
  "setup-required": {
    eyebrow: "ACCOUNT SETUP REQUIRED",
    title: "Complete your account setup",
    message: "This membership cannot sign in until its account setup is completed.",
    icon: "mail-unread-outline" as const,
    iconColor: "#0D9488",
    iconSurface: "bg-brand-50",
    badge: "bg-brand-50 text-brand-700",
  },
  restricted: {
    eyebrow: "ACCESS UNAVAILABLE",
    title: "Your account cannot sign in",
    message: "Your user account or tenant membership is not currently active.",
    icon: "lock-closed-outline" as const,
    iconColor: "#B91C1C",
    iconSurface: "bg-red-50",
    badge: "bg-red-50 text-red-800",
  },
};

export function AccountRestrictedScreen() {
  const [copied, setCopied] = useState(false);
  const params = useLocalSearchParams<{
    status?: AccountRestriction;
    organisation?: string;
    identifier?: string;
    until?: string;
    reference?: string;
    accessStatus?: string;
  }>();
  const status: AccountRestriction = params.status === "suspended" || params.status === "setup-required" || params.status === "restricted" ? params.status : "disabled";
  const content = restrictionContent[status];
  const badgeClasses = content.badge.split(" ");
  const suspendedUntil = params.until && !Number.isNaN(new Date(params.until).getTime())
    ? formatDateTime(params.until)
    : undefined;

  async function copyReference() {
    if (!params.reference) return;
    await Clipboard.setStringAsync(params.reference);
    setCopied(true);
  }

  async function contactAdministrator() {
    const subject = `SynkUp account access — ${params.reference ?? "support request"}`;
    const body = [
      `Organisation: ${params.organisation ?? currentUser.organisation}`,
      `Account: ${params.identifier ?? "Not provided"}`,
      `Status: ${content.title}`,
      `Reference: ${params.reference ?? "Not provided"}`,
      "",
      "Please help me review my SynkUp account access.",
    ].join("\n");
    await Linking.openURL(`mailto:${currentUser.supportEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  }

  return (
    <ScrollView
      className="flex-1 bg-canvas"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerClassName="gap-6 px-6 py-8"
    >
      <View className="items-center gap-4">
        <View className={`h-20 w-20 items-center justify-center rounded-full ${content.iconSurface}`}>
          <Ionicons accessibilityElementsHidden name={content.icon} size={38} color={content.iconColor} />
        </View>
        <View className={`rounded-full px-3 py-1.5 ${badgeClasses[0]}`}>
          <Text className={`text-xs font-bold tracking-wider ${badgeClasses[1]}`}>{content.eyebrow}</Text>
        </View>
        <View className="items-center gap-2">
          <Text accessibilityRole="header" className="text-center text-[28px] font-bold leading-9 text-secondary">{content.title}</Text>
          <Text selectable accessibilityLiveRegion="assertive" className="max-w-80 text-center text-base leading-6 text-slate-600">
            {content.message}
          </Text>
        </View>
      </View>

      <View className="rounded-card border border-line bg-white px-5">
        <View className="gap-1 border-b border-line py-4">
          <Text className="text-xs font-bold uppercase tracking-wider text-slate-400">Organisation</Text>
          <Text selectable className="font-bold text-secondary">{params.organisation ?? "Your organisation"}</Text>
        </View>
        <View className="gap-1 border-b border-line py-4">
          <Text className="text-xs font-bold uppercase tracking-wider text-slate-400">Account</Text>
          <Text selectable className="font-bold text-secondary">{params.identifier ?? "Signed-in account"}</Text>
        </View>
        {status === "suspended" ? (
          <View className="gap-1 border-b border-line py-4">
            <Text className="text-xs font-bold uppercase tracking-wider text-slate-400">Restriction ends</Text>
            <Text selectable className="font-bold text-secondary">{suspendedUntil ?? "Set by your administrator"}</Text>
          </View>
        ) : null}
        {params.accessStatus ? (
          <View className="gap-1 border-b border-line py-4">
            <Text className="text-xs font-bold uppercase tracking-wider text-slate-400">Access status</Text>
            <Text selectable className="font-bold text-secondary">{params.accessStatus}</Text>
          </View>
        ) : null}
        {params.reference ? (
          <View className="flex-row items-center gap-3 py-4">
            <View className="min-w-0 flex-1 gap-1">
              <Text className="text-xs font-bold uppercase tracking-wider text-slate-400">Support reference</Text>
              <Text selectable className="font-semibold text-secondary">{params.reference}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Copy support reference"
              onPress={() => void copyReference()}
              className="min-h-11 flex-row items-center gap-1.5 rounded-control bg-brand-50 px-3 active:opacity-60"
            >
              <Ionicons accessibilityElementsHidden name={copied ? "checkmark" : "copy-outline"} size={17} color="#0D9488" />
              <Text className="text-sm font-bold text-brand-700">{copied ? "Copied" : "Copy"}</Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      {copied ? <Text accessibilityLiveRegion="polite" className="sr-only">Support reference copied</Text> : null}

      <View className={`flex-row gap-3 rounded-control p-4 ${status === "suspended" ? "bg-amber-50" : "bg-red-50"}`}>
        <Ionicons accessibilityElementsHidden name="information-circle-outline" size={22} color={content.iconColor} />
        <Text className={`flex-1 text-sm leading-5 ${status === "suspended" ? "text-amber-900" : "text-red-900"}`}>
          {status === "suspended"
            ? "Access may return automatically at the time shown. Your organisation administrator can explain or review the restriction."
            : status === "setup-required"
              ? "Use a current invitation link to finish setup, or ask your organisation administrator for a new invitation."
              : "Only your organisation administrator can restore this account. Resetting your password will not remove the restriction."}
        </Text>
      </View>

      <View className="gap-3">
        <Button label="Email organisation administrator" onPress={() => void contactAdministrator()} />
        <Button label="View help guidance" variant="secondary" onPress={() => router.push("/settings/help")} />
        <Button label="Use another account" variant="secondary" onPress={() => router.replace("/sign-in")} />
      </View>

      <Text className="text-center text-xs leading-5 text-slate-400">
        Account status is checked by the authentication service before access is granted.
      </Text>
    </ScrollView>
  );
}
