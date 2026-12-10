import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Button } from "@/src/components/ui/button";
import { FormField } from "@/src/components/ui/form-field";
import { KeyboardAwareScrollView } from "@/src/components/ui/keyboard-aware-scroll-view";
import { Pressable, Text, View } from "@/src/tw";
import { useMember } from "@/src/state/member-context";
import { memberAuth } from "@/src/services/auth/member-auth";
import type { FoundOrganization } from "@/src/services/auth/member-auth";
import { ApiError } from "@/src/services/api/client";
import { storage } from "@/src/utils/storage";
import { useAuth } from "@/src/state/auth-context";

function subdomainFromInput(value: string) {
  return value.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\..*$/, "").replace(/\/$/, "");
}

function Logo() {
  return (
    <View className="h-[72px] w-[72px] items-center justify-center rounded-[24px] border border-line bg-white">
      <Image
        source={require("@/assets/images/synkup-logo.png")}
        contentFit="contain"
        style={{ width: 54, height: 54 }}
        accessibilityLabel="SynkUp"
      />
    </View>
  );
}

export function SignInScreen() {
  const params = useLocalSearchParams<{ email?: string; organisation?: string }>();
  const { isOnline } = useMember();
  const { completeLogin } = useAuth();
  const invited = Boolean(params.email);
  const [step, setStep] = useState<"organisation" | "credentials">(invited ? "credentials" : "organisation");
  const [organisationQuery, setOrganisationQuery] = useState(() => params.organisation ?? storage.get("synkup.organization-subdomain", ""));
  const [identifier, setIdentifier] = useState(params.email ?? "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [organization, setOrganization] = useState<FoundOrganization["organization"] | null>(null);

  async function locateOrganisation() {
    const query = organisationQuery.trim().toLowerCase();
    setError("");

    if (!isOnline) {
      setError("You’re offline. Reconnect to locate your organisation.");
      return;
    }
    if (!query) {
      setError("Enter the organisation code or your work or school email.");
      return;
    }

    if (!/^[a-z0-9-]+$/.test(subdomainFromInput(query))) {
      setError("Enter the tenant subdomain supplied by your organisation.");
      return;
    }
    setLoading(true);
    try {
      const result = await memberAuth.findOrganization(subdomainFromInput(query));
      setOrganization(result.organization);
      storage.set("synkup.organization-subdomain", result.organization.subdomain);
      setOrganisationQuery(result.organization.subdomain);
      setStep("credentials");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "We couldn’t find that organisation.");
    } finally { setLoading(false); }
  }

  async function signIn() {
    setError("");
    if (!isOnline) {
      setError("You’re offline. Reconnect before signing in.");
      return;
    }
    if (!identifier.trim()) {
      setError("Enter your email, Staff ID or Matric Number.");
      return;
    }
    if (!password) {
      setError("Enter your password.");
      return;
    }

    setLoading(true);
    try {
      const member = await memberAuth.login(organization?.subdomain ?? subdomainFromInput(organisationQuery), identifier.trim(), password);
      await completeLogin(member);
      router.replace("/(tabs)");
    } catch (reason) {
      if (reason instanceof ApiError && reason.status === 403) {
        router.replace({ pathname: "/account-restricted", params: { status: reason.code === "account_setup_required" ? "setup-required" : "restricted", accessStatus: reason.accessStatus ?? "", organisation: subdomainFromInput(organisationQuery), identifier: identifier.trim() } });
        return;
      }
      setError(reason instanceof Error ? reason.message : "Those details don’t match an active account for this organisation.");
    } finally { setLoading(false); }
  }

  return (
      <KeyboardAwareScrollView
        className="flex-1 bg-canvas"
        contentContainerClassName="flex-grow px-6 pb-24 pt-16"
      >
        {!isOnline ? (
          <View accessibilityRole="alert" className="mb-5 flex-row items-center gap-3 rounded-2xl bg-secondary px-4 py-3">
            <Ionicons name="cloud-offline-outline" size={20} color="white" />
            <Text className="flex-1 text-sm font-semibold text-white">
              You’re offline. Attendance and sign-in need an internet connection.
            </Text>
          </View>
        ) : null}
        <View className="mb-8">
          <Logo />
        </View>

        {step === "organisation" ? (
          <>
            <Text className="max-w-[310px] text-[32px] font-bold leading-[39px] tracking-tight text-secondary">
              Find your organisation
            </Text>
            <Text className="mb-8 mt-3 max-w-[330px] text-base leading-6 text-slate-500">
              Your organisation keeps its SynkUp workspace private. Locate it before signing in.
            </Text>

            <FormField
              label="Organisation subdomain"
              icon="business-outline"
              value={organisationQuery}
              onChangeText={(value) => {
                setOrganisationQuery(value);
                if (error) setError("");
              }}
              onSubmitEditing={locateOrganisation}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="default"
              returnKeyType="next"
              placeholder="e.g. greenfield"
              error={error}
              hint="Use the tenant subdomain supplied by your organisation."
            />

            <Button label="Continue" loading={loading} onPress={locateOrganisation} className="mt-6" />

            <Pressable
              accessibilityRole="button"
              onPress={() => router.push("/invite")}
              className="mt-4 min-h-12 items-center justify-center rounded-control active:bg-brand-50"
            >
              <Text className="font-bold text-brand-700">I have an invitation link</Text>
            </Pressable>

          </>
        ) : (
          <>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setError("");
                setStep("organisation");
              }}
              className="mb-5 min-h-11 flex-row items-center gap-1 self-start"
            >
              <Ionicons name="chevron-back" size={19} color="#0D9488" />
              <Text className="font-bold text-brand-600">Change organisation</Text>
            </Pressable>

            <Text className="text-[32px] font-bold tracking-tight text-secondary">Welcome back</Text>
            <View className="mb-8 mt-4 flex-row items-center gap-3 rounded-2xl border border-brand-100 bg-brand-50 p-4">
              <View className="h-10 w-10 items-center justify-center rounded-xl bg-white">
                <Ionicons name="school-outline" size={21} color="#0D9488" />
              </View>
              <View className="flex-1">
                <Text className="text-xs font-semibold text-slate-500">SIGNING IN TO</Text>
                <Text className="mt-0.5 font-bold text-secondary">{organization?.name ?? subdomainFromInput(organisationQuery)}</Text>
              </View>
              <Ionicons name="checkmark-circle" size={22} color="#0D9488" />
            </View>

            <View className="gap-5">
              <FormField
                label="Email, Staff ID or Matric Number"
                icon="person-outline"
                value={identifier}
                onChangeText={(value) => {
                  setIdentifier(value);
                  if (error) setError("");
                }}
                autoCapitalize="none"
                autoCorrect={false}
                placeholder="e.g. GFU/2026/0142"
                error={error && !identifier.trim() ? error : undefined}
              />
              <FormField
                label="Password"
                icon="lock-closed-outline"
                value={password}
                onChangeText={(value) => {
                  setPassword(value);
                  if (error) setError("");
                }}
                secureTextEntry={!showPassword}
                placeholder="Enter your password"
                onSubmitEditing={signIn}
                returnKeyType="done"
                trailingIcon={showPassword ? "eye-off-outline" : "eye-outline"}
                trailingLabel={showPassword ? "Hide password" : "Show password"}
                onTrailingPress={() => setShowPassword((value) => !value)}
                error={error && identifier.trim() ? error : undefined}
              />
            </View>

            <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: "/forgot-password", params: { organisation: organization?.subdomain ?? subdomainFromInput(organisationQuery) } })} className="mb-5 mt-2 min-h-11 items-end justify-center active:opacity-60">
              <Text className="font-bold text-brand-600">Forgot password?</Text>
            </Pressable>
            <Button label="Sign in securely" loading={loading} onPress={signIn} />
          </>
        )}

        <View className="mt-auto flex-row items-center justify-center gap-2 pt-10">
          <Ionicons name="shield-checkmark-outline" size={16} color="#718096" />
          <Text className="text-xs font-semibold text-slate-500">Secure tenant-scoped access</Text>
        </View>
      </KeyboardAwareScrollView>
  );
}
