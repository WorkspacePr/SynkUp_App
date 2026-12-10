import { Ionicons } from "@expo/vector-icons";
import { CameraView, type BarcodeScanningResult, useCameraPermissions } from "expo-camera";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { ActivityIndicator, useWindowDimensions } from "react-native";
import { Button } from "@/src/components/ui/button";
import { createIdempotencyKey, verifyAttendance } from "@/src/services/attendance";
import { logger } from "@/src/services/logger";
import { useMember } from "@/src/state/member-context";
import { Pressable, ScrollView, Text, View } from "@/src/tw";

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [processing, setProcessing] = useState(false);
  const scanLocked = useRef(false);
  const [torch, setTorch] = useState(false);
  const { width, height } = useWindowDimensions();
  const { isOnline, addRecord, activeSession, records } = useMember();
  const recorded = activeSession && records.find((record) => String(record.sessionId) === String(activeSession.id) && (record.status === "Present" || record.status === "Late"));
  const scanFrameSize = Math.max(220, Math.min(288, width - 56, height * 0.4));

  function closeScanner() {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)");
  }

  async function processPayload(payload: string) {
    if (scanLocked.current || recorded) return;
    scanLocked.current = true;
    if (!isOnline) {
      router.replace({ pathname: "/scan-result", params: { status: "network", payload, key: createIdempotencyKey() } });
      return;
    }

    const key = createIdempotencyKey();
    setProcessing(true);
    try {
      const result = await verifyAttendance(payload, key);
      if (result.status === "success") addRecord(result.record);
      logger.info("attendance_scan_completed", { status: result.status });
      router.replace({
        pathname: "/scan-result",
        params: {
          status: result.status,
          key,
          payload,
          recordId: result.status === "success" ? result.record.id : result.existingRecordId,
        },
      });
    } catch (error) {
      logger.error(error, { flow: "attendance_scan" });
      router.replace({ pathname: "/scan-result", params: { status: "server_error", payload, key } });
    }
  }

  function handleBarcode(result: BarcodeScanningResult) {
    void processPayload(result.data);
  }

  if (!permission) {
    return (
      <View className="flex-1 items-center justify-center bg-black">
        <ActivityIndicator color="#0D9488" size="large" />
        <Text className="mt-4 font-semibold text-white">Starting camera…</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <ScrollView
        className="flex-1 bg-canvas"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerClassName="flex-grow items-center justify-center px-7 py-10"
      >
          <View className="mb-7 h-24 w-24 items-center justify-center rounded-full bg-brand-50">
            <Ionicons accessibilityElementsHidden name="camera-outline" size={44} color="#0D9488" />
          </View>
          <Text className="text-sm font-bold uppercase tracking-wider text-brand-700">SCAN ATTENDANCE</Text>
          <Text accessibilityRole="header" className="mt-2 text-center text-3xl font-bold text-secondary">Allow camera access</Text>
          <Text className="mb-8 mt-3 text-center text-base leading-6 text-slate-500">
            SynkUp uses your camera only to scan live attendance QR codes.
          </Text>
          <Button label="Allow camera access" onPress={requestPermission} className="w-full" />
          <Button label="Not now" variant="secondary" onPress={closeScanner} className="mt-3 w-full" />
      </ScrollView>
    );
  }

  return (
    <View className="flex-1 bg-black">
      <CameraView
        style={{ flex: 1 }}
        facing="back"
        enableTorch={torch}
        barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
        active={!processing && !recorded}
        onBarcodeScanned={processing || recorded ? undefined : handleBarcode}
      />
      <View className="absolute inset-0 px-6 pb-10 pt-14">
        <View className="flex-row items-center justify-between">
          <Pressable accessibilityLabel="Close scanner" onPress={closeScanner} className="h-12 w-12 items-center justify-center rounded-full bg-black/60">
            <Ionicons name="chevron-back" size={26} color="white" />
          </Pressable>
          <Text accessibilityRole="header" className="text-lg font-bold text-white">Scan attendance</Text>
          <Pressable accessibilityLabel={torch ? "Turn torch off" : "Turn torch on"} onPress={() => setTorch((value) => !value)} className="h-12 w-12 items-center justify-center rounded-full bg-black/60">
            <Ionicons name={torch ? "flash" : "flash-off"} size={23} color="white" />
          </Pressable>
        </View>
        <View className="flex-1 items-center justify-center">
          <View
            accessibilityLabel="QR code scanning area"
            className={`items-center justify-center rounded-card border-[3px] ${recorded ? "border-green-400" : processing ? "border-teal-200" : "border-brand-500"}`}
            style={{ width: scanFrameSize, height: scanFrameSize, borderCurve: "continuous" }}
          >
            {processing ? <View className="items-center gap-3 rounded-control bg-black/80 p-6"><Ionicons name="checkmark-circle" size={34} color="#5EEAD4" /><ActivityIndicator color="white" size="large" /></View> : null}
          </View>
          <Text accessibilityLiveRegion="polite" className="mt-8 rounded-full bg-black/70 px-5 py-3 text-center text-sm font-bold text-white">
            {processing ? "Verifying securely…" : "Place the live QR code inside the frame"}
          </Text>
          {recorded ? <Button label="View attendance record" className="mt-5" onPress={() => router.replace({ pathname: "/attendance/[id]", params: { id: recorded.id } })} /> : null}
        </View>
      </View>
    </View>
  );
}
