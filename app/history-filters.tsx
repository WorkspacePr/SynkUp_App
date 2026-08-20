import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { type ComponentProps, useMemo, useState } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/src/components/ui/button";
import {
  type HistoryDateFilter,
  type HistoryStatusFilter,
  useMember,
} from "@/src/state/member-context";
import { Pressable, ScrollView, Text, View } from "@/src/tw";

type IconName = ComponentProps<typeof Ionicons>["name"];

type ChoiceProps<T extends string> = {
  description: string;
  icon: IconName;
  label: T;
  onPress: () => void;
  selected: boolean;
};

function Choice<T extends string>({
  description,
  icon,
  label,
  onPress,
  selected,
}: ChoiceProps<T>) {
  return (
    <Pressable
      accessibilityLabel={`${label}. ${description}`}
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      className={`min-h-[68px] flex-1 flex-row items-center gap-3 rounded-control border px-4 py-3 ${
        selected
          ? "border-brand-500 bg-brand-50"
          : "border-line bg-white"
      }`}
      onPress={onPress}
    >
      <View
        className={`h-10 w-10 items-center justify-center rounded-[14px] ${
          selected ? "bg-brand-500" : "bg-slate-100"
        }`}
      >
        <Ionicons
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          color={selected ? "#FFFFFF" : "#475569"}
          name={icon}
          size={20}
        />
      </View>
      <View className="min-w-0 flex-1">
        <Text
          className={`text-[15px] font-bold ${
            selected ? "text-brand-800" : "text-secondary"
          }`}
        >
          {label}
        </Text>
        <Text className="mt-0.5 text-xs leading-4 text-slate-500">
          {description}
        </Text>
      </View>
      <Ionicons
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        color={selected ? "#0D9488" : "#CBD5E1"}
        name={selected ? "checkmark-circle" : "ellipse-outline"}
        size={22}
      />
    </Pressable>
  );
}

const statusOptions: {
  description: string;
  icon: IconName;
  label: HistoryStatusFilter;
}[] = [
  { label: "All", description: "Every record", icon: "layers-outline" },
  { label: "Present", description: "Confirmed on time", icon: "checkmark-circle-outline" },
  { label: "Late", description: "Confirmed after start", icon: "time-outline" },
  { label: "Absent", description: "Missed sessions", icon: "close-circle-outline" },
];

const dateOptions: {
  description: string;
  icon: IconName;
  label: HistoryDateFilter;
}[] = [
  { label: "All time", description: "Your complete history", icon: "calendar-outline" },
  { label: "30 days", description: "Most recent month", icon: "today-outline" },
  { label: "90 days", description: "Most recent quarter", icon: "calendar-number-outline" },
];

export default function HistoryFiltersSheet() {
  const insets = useSafeAreaInsets();
  const { historyFilters, setHistoryFilters, clearHistoryFilters } = useMember();
  const [status, setStatus] = useState<HistoryStatusFilter>(historyFilters.status);
  const [date, setDate] = useState<HistoryDateFilter>(historyFilters.date);
  const activeCount = Number(status !== "All") + Number(date !== "All time");
  const summary = useMemo(
    () =>
      activeCount
        ? [status !== "All" ? status : null, date !== "All time" ? `Last ${date}` : null]
            .filter(Boolean)
            .join(" · ")
        : "All attendance records",
    [activeCount, date, status],
  );

  function applyFilters() {
    setHistoryFilters({ ...historyFilters, status, date });
    router.back();
  }

  function clearAll() {
    setStatus("All");
    setDate("All time");
    clearHistoryFilters();
    router.back();
  }

  return (
    <View className="flex-1 bg-canvas">
      <ScrollView
        className="flex-1"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerClassName="px-5 pb-6 pt-3"
        nestedScrollEnabled
        scrollEventThrottle={16}
      >
      <View className="mb-6 flex-row items-center gap-4 rounded-card bg-secondary p-5">
        <View className="h-12 w-12 items-center justify-center rounded-control bg-white/10">
          <Ionicons name="options-outline" size={24} color="#FFFFFF" />
        </View>
        <View className="min-w-0 flex-1">
          <View className="flex-row items-center gap-2">
            <Text accessibilityRole="header" className="text-lg font-bold text-white">
              Refine your history
            </Text>
            {activeCount ? (
              <View className="min-w-6 items-center rounded-full bg-brand-500 px-2 py-0.5">
                <Text className="text-xs font-bold text-white">{activeCount}</Text>
              </View>
            ) : null}
          </View>
          <Text className="mt-1 text-sm leading-5 text-slate-300">
            Narrow records by attendance status and date.
          </Text>
        </View>
      </View>

      <View className="gap-6">
        <View>
          <Text className="text-base font-bold text-secondary">Attendance status</Text>
          <Text className="mb-3 mt-1 text-sm text-slate-500">
            Choose one status to show.
          </Text>
          <View accessibilityRole="radiogroup" className="gap-2.5">
            {statusOptions.map((option) => (
              <Choice
                key={option.label}
                {...option}
                selected={status === option.label}
                onPress={() => setStatus(option.label)}
              />
            ))}
          </View>
        </View>

        <View>
          <Text className="text-base font-bold text-secondary">Date range</Text>
          <Text className="mb-3 mt-1 text-sm text-slate-500">
            Limit results to a recent period.
          </Text>
          <View accessibilityRole="radiogroup" className="gap-2.5">
            {dateOptions.map((option) => (
              <Choice
                key={option.label}
                {...option}
                selected={date === option.label}
                onPress={() => setDate(option.label)}
              />
            ))}
          </View>
        </View>
      </View>

      </ScrollView>

      <View
        className="gap-3 border-t border-line bg-white px-5 pt-4"
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}
      >
        <View className="flex-row items-center gap-3">
          <View className="h-10 w-10 items-center justify-center rounded-[14px] bg-brand-50">
            <Ionicons name="funnel-outline" color="#0D9488" size={19} />
          </View>
          <View className="flex-1">
            <Text className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Showing
            </Text>
            <Text accessibilityLiveRegion="polite" className="mt-0.5 font-bold text-secondary">
              {summary}
            </Text>
          </View>
        </View>
        <Button
          label={activeCount ? `Apply ${activeCount} filter${activeCount === 1 ? "" : "s"}` : "Show all records"}
          onPress={applyFilters}
        />
        <Button
          disabled={!activeCount}
          label="Clear all filters"
          variant="secondary"
          onPress={clearAll}
        />
      </View>
    </View>
  );
}
