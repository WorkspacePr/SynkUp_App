import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Button } from "@/src/components/ui/button";
import { FormField } from "@/src/components/ui/form-field";
import { KeyboardAwareScrollView } from "@/src/components/ui/keyboard-aware-scroll-view";
import { Text, View } from "@/src/tw";
import { memberAuth } from "@/src/services/auth/member-auth";
import { storage } from "@/src/utils/storage";

export default function ForgotPasswordScreen() {
  const { organisation } = useLocalSearchParams<{ organisation?: string }>();
  const [identifier, setIdentifier] = useState("");
  const [sent, setSent] = useState(false);
  const [tenant, setTenant] = useState(() => organisation ?? storage.get("synkup.organization-subdomain", ""));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const valid = identifier.trim().length >= 3;
  async function submit() {
    setError("");
    setLoading(true);
    try {
      await memberAuth.forgotPassword(identifier.trim(), { subdomain: tenant.trim() });
      storage.set("synkup.organization-subdomain", tenant.trim());
      setSent(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "We could not send reset instructions.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <KeyboardAwareScrollView
      className="flex-1 bg-canvas"
      contentContainerClassName="flex-grow gap-6 px-6 pb-24 pt-12"
    >
      {sent ? (
        <View className="rounded-card border border-line bg-white p-6">
          <View className="mb-5 h-14 w-14 items-center justify-center rounded-full bg-brand-50"><Ionicons name="mail-outline" size={27} color="#0D9488" /></View>
          <Text accessibilityRole="header" className="text-2xl font-bold text-secondary">Check your inbox</Text>
          <Text className="mt-3 text-base leading-6 text-slate-500">If an active account matches {identifier}, we will email password reset instructions. Check your spam folder too.</Text>
          <Text className="mt-4 text-sm text-slate-500">The link may take a few minutes to arrive.</Text>
          <Button label="Return to sign in" className="mt-6" onPress={() => router.replace("/sign-in")} />
        </View>
      ) : (
        <>
          <View>
            <View className="mb-6 h-16 w-16 items-center justify-center rounded-card bg-brand-50"><Ionicons name="lock-open-outline" size={30} color="#0D9488" /></View>
            <Text className="text-sm font-bold uppercase tracking-wider text-brand-700">ACCOUNT RECOVERY</Text>
            <Text accessibilityRole="header" className="mt-2 text-3xl font-bold text-secondary">Forgot your password?</Text>
            <Text className="mt-3 text-base leading-6 text-slate-500">Enter the email address for your SynkUp account. We will send you a reset link.</Text>
          </View>
          <FormField label="Organisation code" icon="business-outline" value={tenant} onChangeText={setTenant} autoCapitalize="none" placeholder="e.g. greenfield" />
          <FormField label="Email address" icon="person-outline" value={identifier} onChangeText={setIdentifier} autoCapitalize="none" keyboardType="email-address" placeholder="you@organisation.edu" error={error || undefined} />
          <Button label="Send reset instructions" loading={loading} disabled={!valid || !tenant.trim()} onPress={submit} />
          <Button label="Back to sign in" variant="secondary" onPress={() => router.back()} />
        </>
      )}
    </KeyboardAwareScrollView>
  );
}
