import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Button } from "@/src/components/ui/button";
import { FormField } from "@/src/components/ui/form-field";
import { KeyboardAwareScrollView } from "@/src/components/ui/keyboard-aware-scroll-view";
import { memberAuth } from "@/src/services/auth/member-auth";
import { Text, View } from "@/src/tw";

export default function ResetPasswordScreen() {
  const { uid, token, subdomain } = useLocalSearchParams<{ uid?: string; token?: string; subdomain?: string }>();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);
  const ready = Boolean(uid && token && subdomain);

  async function submit() {
    if (!ready) return setError("This reset link is incomplete. Request a new one from the sign-in screen.");
    if (password.length < 8) return setError("Use a password with at least 8 characters.");
    if (password !== confirm) return setError("Passwords do not match.");
    setError(""); setLoading(true);
    try {
      await memberAuth.resetPassword({ subdomain: subdomain! }, uid!, token!, password);
      setCompleted(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Your password could not be reset.");
    } finally { setLoading(false); }
  }

  return (
      <KeyboardAwareScrollView
        className="flex-1 bg-canvas"
        contentContainerClassName="flex-grow justify-center gap-6 px-6 pb-24 pt-10"
      >
        {completed ? <View className="gap-4 rounded-card border border-line bg-white p-6">
          <View className="h-16 w-16 items-center justify-center rounded-full bg-brand-50"><Ionicons name="checkmark-circle" size={38} color="#0D9488" /></View>
          <Text accessibilityRole="header" className="text-2xl font-bold text-secondary">Password updated</Text>
          <Text className="text-base leading-6 text-slate-500">Your new password is ready. Sign in to continue.</Text>
          <Button label="Continue to sign in" onPress={() => router.replace("/sign-in")} />
        </View> : !ready ? <View className="gap-4 rounded-card border border-line bg-white p-6">
          <View className="h-16 w-16 items-center justify-center rounded-full bg-amber-50"><Ionicons name="link-outline" size={30} color="#B45309" /></View>
          <Text accessibilityRole="header" className="text-2xl font-bold text-secondary">This link cannot be used</Text>
          <Text className="text-base leading-6 text-slate-500">Open the full link from your reset email, or request a new one.</Text>
          <Button label="Request a new link" onPress={() => router.replace("/forgot-password")} />
        </View> : <>
        <View className="gap-2">
          <Text className="text-sm font-bold uppercase tracking-wider text-brand-700">ACCOUNT RECOVERY</Text>
          <Text accessibilityRole="header" className="text-[30px] font-bold text-secondary">
            Choose a new password
          </Text>
          <Text className="text-base leading-6 text-slate-500">
            Create a new password for your SynkUp account.
          </Text>
        </View>
        <FormField label="New password" icon="lock-closed-outline" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" error={error || undefined} />
        <FormField label="Confirm new password" icon="shield-checkmark-outline" value={confirm} onChangeText={setConfirm} secureTextEntry autoCapitalize="none" onSubmitEditing={submit} />
        <Button label="Reset password" loading={loading} disabled={!ready} onPress={submit} />
        </>}
      </KeyboardAwareScrollView>
  );
}
