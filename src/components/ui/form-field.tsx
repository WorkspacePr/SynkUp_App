import { Ionicons } from "@expo/vector-icons";
import { use, useRef, useState } from "react";
import type { TextInput as NativeTextInput, TextInputProps } from "react-native";
import { KeyboardScrollContext } from "@/src/components/ui/keyboard-aware-scroll-view";
import { Pressable, Text, TextInput, View } from "@/src/tw";

type Props = TextInputProps & {
  label: string;
  icon: React.ComponentProps<typeof Ionicons>["name"];
  error?: string;
  hint?: string;
  trailingIcon?: React.ComponentProps<typeof Ionicons>["name"];
  trailingLabel?: string;
  onTrailingPress?: () => void;
};

export function FormField({
  label,
  icon,
  error,
  hint,
  trailingIcon,
  trailingLabel,
  onTrailingPress,
  onFocus,
  onBlur,
  ...inputProps
}: Props) {
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<NativeTextInput>(null);
  const revealInput = use(KeyboardScrollContext);

  return (
    <View className="gap-2">
      <Text className="text-sm font-bold text-secondary">{label}</Text>
      <View
        className={`h-[58px] flex-row items-center rounded-control border bg-white px-4 ${
          error ? "border-red-500" : focused ? "border-brand-500" : "border-line"
        }`}
      >
        <Ionicons accessibilityElementsHidden name={icon} size={21} color={focused ? "#0D9488" : "#7A8998"} />
        <TextInput
          ref={inputRef}
          className="h-full flex-1 px-3 text-base text-secondary"
          placeholderTextColor="#96A2AF"
          onFocus={(event) => {
            setFocused(true);
            revealInput?.(inputRef.current);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          {...inputProps}
        />
        {trailingIcon && onTrailingPress ? (
          <Pressable
            accessibilityLabel={trailingLabel}
            accessibilityRole="button"
            onPress={onTrailingPress}
            className="h-11 w-11 items-center justify-center rounded-xl"
          >
            <Ionicons name={trailingIcon} size={22} color="#637282" />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <View className="flex-row items-center gap-1.5">
          <Ionicons accessibilityElementsHidden name="alert-circle" size={15} color="#B91C1C" />
          <Text selectable className="flex-1 text-[13px] font-semibold text-red-700">{error}</Text>
        </View>
      ) : hint ? (
        <Text className="text-[13px] leading-5 text-slate-500">{hint}</Text>
      ) : null}
    </View>
  );
}
