import type { ReactNode } from "react";
import { Text, View } from "@/src/tw";

export function ScreenHeading({ eyebrow, title, description, className = "" }: {
  eyebrow: string;
  title: string;
  description?: string;
  className?: string;
}) {
  return (
    <View className={className}>
      <Text className="text-sm font-bold uppercase tracking-wider text-brand-700">{eyebrow}</Text>
      <Text accessibilityRole="header" className="mt-1 text-2xl font-bold tracking-tight text-secondary">{title}</Text>
      {description ? <Text className="mt-2 text-sm leading-5 text-slate-500">{description}</Text> : null}
    </View>
  );
}

export function SurfaceCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <View className={`rounded-card border border-line bg-white p-5 ${className}`}>{children}</View>;
}
