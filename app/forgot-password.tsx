import { router } from "expo-router";
import { useState } from "react";
import { Button } from "@/src/components/ui/button";
import { FormField } from "@/src/components/ui/form-field";
import { KeyboardAwareScrollView } from "@/src/components/ui/keyboard-aware-scroll-view";
import { Text, View } from "@/src/tw";
import { memberAuth } from "@/src/services/auth/member-auth";
import { storage } from "@/src/utils/storage";

export default function ForgotPasswordScreen() {
  const [identifier, setIdentifier] = useState("");
  const [sent, setSent] = useState(false);
  const [tenant, setTenant] = useState(() => storage.get("synkup.organization-subdomain", ""));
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
      contentContainerClassName="gap-6 px-5 pb-24 pt-6"
    >
      {sent ? (
        <View className="rounded-card border border-line bg-white p-6">
          <Text accessibilityRole="header" className="text-2xl font-bold text-secondary">Check your email</Text>
          <Text className="mt-3 text-base leading-6 text-slate-500">If an active account matches {identifier}, your organisation’s password-reset instructions will be sent.</Text>
          <Button label="Return to sign in" className="mt-6" onPress={() => router.replace("/sign-in")} />
        </View>
      ) : (
        <>
          <View>
            <Text accessibilityRole="header" className="text-2xl font-bold text-secondary">Recover your account</Text>
            <Text className="mt-2 text-base leading-6 text-slate-500">Enter your email, Staff ID, or Matric Number.</Text>
          </View>
          <FormField label="Organisation subdomain" icon="business-outline" value={tenant} onChangeText={setTenant} autoCapitalize="none" placeholder="e.g. greenfield" />
          <FormField label="Email address" icon="person-outline" value={identifier} onChangeText={setIdentifier} autoCapitalize="none" keyboardType="email-address" placeholder="you@organisation.edu" error={error || undefined} />
          <Button label="Send reset instructions" loading={loading} disabled={!valid || !tenant.trim()} onPress={submit} />
        </>
      )}
    </KeyboardAwareScrollView>
  );
}
