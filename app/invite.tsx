import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
import { Button } from "@/src/components/ui/button";
import { FormField } from "@/src/components/ui/form-field";
import { KeyboardAwareScrollView } from "@/src/components/ui/keyboard-aware-scroll-view";
import { ScrollView, Text, View } from "@/src/tw";
import { memberAuth } from "@/src/services/auth/member-auth";

export default function InviteScreen() {
  const params = useLocalSearchParams<{ token?: string; email?: string; organisation?: string }>();
  const email = params.email;
  const organisation = params.organisation;
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const requirements = useMemo(() => ({
    length: password.length >= 8,
    number: /\d/.test(password),
    mixedCase: /[a-z]/.test(password) && /[A-Z]/.test(password),
    match: password.length > 0 && password === confirmPassword,
  }), [confirmPassword, password]);
  const valid = Object.values(requirements).every(Boolean);

  async function completeSetup() {
    if (!params.token) return;
    setError(""); setLoading(true);
    try {
      await memberAuth.register(params.token, password, confirmPassword);
      setReady(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Your account setup could not be completed.");
    } finally { setLoading(false); }
  }

  if (!params.token) {
    return (
      <ScrollView
        className="flex-1 bg-canvas"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerClassName="flex-grow items-center justify-center gap-5 px-6 py-10"
      >
        <View className="h-20 w-20 items-center justify-center rounded-card border border-line bg-white">
          <Image source={require("@/assets/images/synkup-logo.png")} contentFit="contain" style={{ width: 56, height: 56 }} accessibilityLabel="SynkUp" />
        </View>
        <View className="items-center gap-2">
          <Text accessibilityRole="header" className="text-center text-[28px] font-bold text-secondary">Open your invitation email</Text>
          <Text className="max-w-80 text-center text-base leading-6 text-slate-500">
            For your security, account setup only opens from the unique invitation link sent by your organisation.
          </Text>
        </View>
        <View className="w-full gap-3 rounded-card border border-line bg-white p-5">
          <View className="flex-row gap-3">
            <Ionicons accessibilityElementsHidden name="mail-unread-outline" size={22} color="#0D9488" />
            <Text className="flex-1 text-sm leading-5 text-slate-600">Check the inbox and spam folder for an email from SynkUp.</Text>
          </View>
          <View className="h-px bg-line" />
          <View className="flex-row gap-3">
            <Ionicons accessibilityElementsHidden name="help-circle-outline" size={22} color="#0D9488" />
            <Text className="flex-1 text-sm leading-5 text-slate-600">If the link has expired, ask your organisation administrator to send another invitation.</Text>
          </View>
        </View>
        <Button label="Return to sign in" className="mt-2 w-full" onPress={() => router.replace("/sign-in")} />
        <Button label="Get help" variant="secondary" className="w-full" onPress={() => router.push("/settings/help")} />
      </ScrollView>
    );
  }

  if (ready) {
    return (
      <ScrollView
        className="flex-1 bg-canvas"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerClassName="flex-grow items-center justify-center gap-5 px-6 py-10"
      >
        <View className="h-20 w-20 items-center justify-center rounded-full bg-brand-50">
          <Ionicons name="checkmark-circle" size={48} color="#0D9488" />
        </View>
        <View className="items-center gap-2">
          <Text accessibilityRole="header" className="text-center text-3xl font-bold text-secondary">You’re ready to join</Text>
          <Text className="max-w-80 text-center text-base leading-6 text-slate-500">Your account is ready. Sign in with the password you just created.</Text>
        </View>
        <Button
          label="Continue to sign in"
          className="mt-3 w-full"
          onPress={() => router.replace({ pathname: "/sign-in", params: { email: email ?? "", organisation: organisation ?? "" } })}
        />
      </ScrollView>
    );
  }

  return (
      <KeyboardAwareScrollView
        className="flex-1 bg-canvas"
        contentContainerClassName="gap-5 px-6 pb-24 pt-7"
      >
        <View className="items-center gap-4">
          <View className="h-16 w-16 items-center justify-center rounded-control border border-line bg-white">
            <Image source={require("@/assets/images/synkup-logo.png")} contentFit="contain" style={{ width: 46, height: 46 }} accessibilityLabel="SynkUp" />
          </View>
          <View className="items-center gap-2">
            <Text accessibilityRole="header" className="text-center text-[28px] font-bold text-secondary">Join your organisation</Text>
            <Text className="max-w-80 text-center text-base leading-6 text-slate-500">
              Review the invitation and create the password you’ll use in SynkUp.
            </Text>
          </View>
        </View>

        <View className="gap-4 rounded-card border border-line bg-white p-5">
          <View className="flex-row items-center gap-3">
            <View className="h-11 w-11 items-center justify-center rounded-control bg-brand-50">
              <Ionicons name="business-outline" size={21} color="#0D9488" />
            </View>
            <View className="flex-1">
              <Text className="text-xs font-bold uppercase tracking-wider text-slate-400">Organisation</Text>
              <Text selectable className="mt-1 font-bold text-secondary">{organisation ?? "Organisation confirmed by invitation"}</Text>
            </View>
          </View>
          <View className="h-px bg-line" />
          <View>
            <Text className="text-xs font-bold uppercase tracking-wider text-slate-400">Invited account</Text>
            <Text selectable className="mt-1 font-bold text-secondary">{email ?? "Account confirmed by invitation"}</Text>
          </View>
        </View>

        <View accessibilityRole="alert" className="flex-row gap-3 rounded-control bg-amber-50 p-4">
          <Ionicons accessibilityElementsHidden name="information-circle-outline" size={22} color="#B45309" />
          <Text className="flex-1 text-sm leading-5 text-amber-800">Your password is sent only to the secure account-setup endpoint.</Text>
        </View>

        <View className="gap-5">
          <FormField
            label="Create password"
            icon="lock-closed-outline"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            returnKeyType="next"
            trailingIcon={showPassword ? "eye-off-outline" : "eye-outline"}
            trailingLabel={showPassword ? "Hide password" : "Show password"}
            onTrailingPress={() => setShowPassword((value) => !value)}
          />
          <FormField
            label="Confirm password"
            icon="shield-checkmark-outline"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            returnKeyType="done"
            error={confirmPassword && !requirements.match ? "Passwords do not match." : undefined}
          />
        </View>

        <View className="gap-2 rounded-control bg-white p-4">
          {([
            ["At least 8 characters", requirements.length],
            ["Uppercase and lowercase letters", requirements.mixedCase],
            ["At least one number", requirements.number],
            ["Passwords match", requirements.match],
          ] as const).map(([label, met]) => (
            <View key={label} className="flex-row items-center gap-2">
              <Ionicons name={met ? "checkmark-circle" : "ellipse-outline"} size={18} color={met ? "#0D9488" : "#94A3B8"} />
              <Text className={met ? "text-sm font-semibold text-brand-700" : "text-sm text-slate-500"}>{label}</Text>
            </View>
          ))}
        </View>

        {error ? <Text accessibilityRole="alert" className="text-sm font-semibold text-red-700">{error}</Text> : null}
        <Button label="Complete account setup" loading={loading} disabled={!valid} onPress={completeSetup} />
        <Text className="text-center text-xs leading-5 text-slate-400">
          The invitation token should expire after first use and must never contain the password.
        </Text>
      </KeyboardAwareScrollView>
  );
}
