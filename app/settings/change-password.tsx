import { router, useNavigation } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";
import { Button } from "@/src/components/ui/button";
import { FormField } from "@/src/components/ui/form-field";
import { KeyboardAwareScrollView } from "@/src/components/ui/keyboard-aware-scroll-view";
import { ScrollView, Text, View } from "@/src/tw";
import { memberAuth } from "@/src/services/auth/member-auth";
import { tokenStore } from "@/src/services/auth/token-store";

export default function ChangePasswordScreen() {
  const navigation = useNavigation();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [validated, setValidated] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const dirty = Boolean(current || next || confirm) && !validated;
  const requirements = useMemo(() => ({
    length: next.length >= 8,
    upper: /[A-Z]/.test(next),
    lower: /[a-z]/.test(next),
    number: /\d/.test(next),
    match: Boolean(next) && next === confirm,
  }), [next, confirm]);
  const valid = Boolean(current) && Object.values(requirements).every(Boolean);

  async function submit() {
    setError(""); setLoading(true);
    try {
      const tokens = await tokenStore.get();
      if (!tokens) throw new Error("Your session has expired. Please sign in again.");
      await memberAuth.changePassword(tokens.access, current, next, confirm);
      await tokenStore.clear();
      setValidated(true);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Your password could not be changed."); }
    finally { setLoading(false); }
  }

  useEffect(() => navigation.addListener("beforeRemove", (event) => {
    if (!dirty) return;
    event.preventDefault();
    Alert.alert("Discard password changes?", "Your entered password fields will be cleared.", [
      { text: "Keep editing", style: "cancel" },
      { text: "Discard", style: "destructive", onPress: () => navigation.dispatch(event.data.action) },
    ]);
  }), [navigation, dirty]);

  if (validated) {
    return (
      <ScrollView className="flex-1 bg-canvas" contentInsetAdjustmentBehavior="automatic" contentContainerClassName="px-5 py-6">
        <View className="rounded-card border border-line bg-white p-6">
          <Text accessibilityRole="header" className="text-2xl font-bold text-secondary">Password ready to update</Text>
          <Text className="mt-3 text-base leading-6 text-slate-500">Your password has been updated. For your security, sign in again with your new password.</Text>
          <Button label="Sign in again" className="mt-6" onPress={() => router.replace("/sign-in")} />
        </View>
      </ScrollView>
    );
  }

  return (
    <KeyboardAwareScrollView
      className="flex-1 bg-canvas"
      contentContainerClassName="gap-5 px-5 pb-24 pt-6"
    >
      <FormField label="Current password" icon="lock-closed-outline" secureTextEntry value={current} onChangeText={setCurrent} returnKeyType="next" placeholder="Current password" />
      <FormField label="New password" icon="key-outline" secureTextEntry value={next} onChangeText={setNext} returnKeyType="next" placeholder="Create a strong password" />
      <View className="rounded-control bg-white p-4">
        {[
          ["At least 8 characters", requirements.length],
          ["Uppercase and lowercase letters", requirements.upper && requirements.lower],
          ["At least one number", requirements.number],
        ].map(([label, met]) => <Text key={String(label)} className={`py-1 text-sm font-semibold ${met ? "text-green-700" : "text-slate-500"}`}>{met ? "✓" : "○"} {label}</Text>)}
      </View>
      <FormField label="Confirm new password" icon="checkmark-circle-outline" secureTextEntry value={confirm} onChangeText={setConfirm} returnKeyType="done" placeholder="Repeat new password" error={confirm && !requirements.match ? "The new passwords do not match." : undefined} />
      {error ? <Text accessibilityRole="alert" className="text-sm font-semibold text-red-700">{error}</Text> : null}
      <Button label="Update password" loading={loading} disabled={!valid} onPress={submit} />
    </KeyboardAwareScrollView>
  );
}
