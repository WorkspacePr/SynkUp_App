import { Pressable, View } from "@/src/tw";

export function Toggle({ value, onValueChange, label, disabled = false }: {
  value: boolean;
  onValueChange: (value: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      onPress={() => onValueChange(!value)}
      hitSlop={8}
      className={`h-12 w-[72px] justify-center rounded-full border-2 px-1 ${value ? "border-brand-600 bg-brand-600" : "border-slate-300 bg-slate-200"} ${disabled ? "opacity-50" : ""}`}
    >
      <View className={`h-9 w-9 rounded-full bg-white shadow-sm ${value ? "self-end" : "self-start"}`} />
    </Pressable>
  );
}
