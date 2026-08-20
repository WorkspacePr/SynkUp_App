import { ActivityIndicator } from "react-native";
import { Pressable, Text } from "@/src/tw";

type Props = React.ComponentProps<typeof Pressable> & {
  label: string;
  variant?: "primary" | "secondary" | "danger";
  loading?: boolean;
};

const variants = {
  primary: "bg-brand-600",
  secondary: "border border-line bg-white",
  danger: "bg-red-50 border border-red-200",
};

export function Button({ label, variant = "primary", loading, disabled, className = "", ...props }: Props) {
  const textClass = variant === "primary" ? "text-white" : variant === "danger" ? "text-red-700" : "text-ink";
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled || loading), busy: Boolean(loading) }}
      disabled={disabled || loading}
      className={`h-14 items-center justify-center rounded-control active:opacity-75 ${variants[variant]} ${disabled ? "opacity-45" : ""} ${className}`}
      {...props}
    >
      {loading ? <ActivityIndicator color={variant === "primary" ? "white" : "#0f766e"} /> : (
        <Text className={`text-base font-bold ${textClass}`}>{label}</Text>
      )}
    </Pressable>
  );
}
