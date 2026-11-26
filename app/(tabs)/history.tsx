import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { SectionList, useWindowDimensions } from "react-native";
import { RecordCard } from "@/src/components/attendance/record-card";
import { useMember } from "@/src/state/member-context";
import { monthLabel } from "@/src/utils/date";
import { Pressable, Text, TextInput, View } from "@/src/tw";

const PAGE_SIZE = 8;

export default function HistoryScreen() {
  const { records, now, historyFilters, setHistoryFilters, clearHistoryFilters } =
    useMember();
  const { fontScale } = useWindowDimensions();
  const largeText = fontScale >= 1.6;
  const [page, setPage] = useState(1);

  const filtered = useMemo(
    () =>
      records.filter((record) => {
        const matchesQuery = `${record.sessionName} ${record.audience}`
          .toLowerCase()
          .includes(historyFilters.query.trim().toLowerCase());
        const matchesStatus =
          historyFilters.status === "All" ||
          record.status === historyFilters.status;
        const age = record.confirmedAt ? now - new Date(record.confirmedAt).getTime() : 0;
        const limit =
          historyFilters.date === "30 days"
            ? 30
            : historyFilters.date === "90 days"
              ? 90
              : Infinity;
        return matchesQuery && matchesStatus && age <= limit * 86400000;
      }),
    [records, historyFilters, now],
  );

  const visible = filtered.slice(0, page * PAGE_SIZE);
  const sections = Object.entries(
    visible.reduce<Record<string, typeof visible>>((result, record) => {
      const label = record.confirmedAt ? monthLabel(record.confirmedAt) : "Unconfirmed";
      result[label] = [...(result[label] ?? []), record];
      return result;
    }, {}),
  ).map(([title, data]) => ({ title, data }));
  const activeFilterCount =
    Number(historyFilters.status !== "All") +
    Number(historyFilters.date !== "All time");
  const summary = {
    present: filtered.filter((item) => item.status === "Present").length,
    late: filtered.filter((item) => item.status === "Late").length,
    absent: filtered.filter((item) => item.status === "Absent").length,
  };

  return (
    <View className="flex-1 bg-canvas px-5 pt-14">
      <Text
        accessibilityRole="header"
        className="text-3xl font-bold tracking-tight text-secondary"
      >
        Attendance history
      </Text>
      <Text className="mb-5 mt-1 text-sm text-slate-500">
        Your confirmed attendance records.
      </Text>

      <View className="mb-3 flex-row gap-3">
        <View className="h-14 flex-1 flex-row items-center rounded-control border border-line bg-white px-4">
          <Ionicons
            name="search-outline"
            size={21}
            color="#7A8998"
            accessibilityElementsHidden
          />
          <TextInput
            accessibilityLabel="Search attendance history"
            value={historyFilters.query}
            onChangeText={(query) => {
              setHistoryFilters({ ...historyFilters, query });
              setPage(1);
            }}
            placeholder="Course or session"
            placeholderTextColor="#96A2AF"
            className="h-full flex-1 px-3 text-base text-secondary"
          />
          {historyFilters.query ? (
            <Pressable
              accessibilityLabel="Clear search"
              onPress={() =>
                setHistoryFilters({ ...historyFilters, query: "" })
              }
              className="h-11 w-11 items-center justify-center"
            >
              <Ionicons name="close-circle" size={20} color="#94A3B8" />
            </Pressable>
          ) : null}
        </View>
        <Pressable
          accessibilityLabel={`Filter attendance, ${activeFilterCount} active`}
          onPress={() => router.push("/history-filters")}
          className="relative h-14 w-14 items-center justify-center rounded-control bg-secondary active:opacity-75"
        >
          <Ionicons name="options-outline" size={23} color="white" />
          {activeFilterCount ? (
            <View className="absolute -right-1 -top-1 h-6 min-w-6 items-center justify-center rounded-full bg-brand-500 px-1">
              <Text className="text-xs font-bold text-white">
                {activeFilterCount}
              </Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      <View
        className={`mb-3 rounded-control border border-line bg-white px-4 py-3 ${largeText ? "gap-2" : "flex-row"}`}
      >
        {[
          ["Present", summary.present, "text-green-700"],
          ["Late", summary.late, "text-amber-700"],
          ["Absent", summary.absent, "text-red-700"],
        ].map(([label, value, color], index) => (
          <View
            key={String(label)}
            className={
              largeText
                ? "flex-row items-center justify-between py-1"
                : `flex-1 ${index ? "border-l border-line pl-4" : ""}`
            }
          >
            <Text
              style={{ fontVariant: ["tabular-nums"] }}
              className={`text-lg font-bold ${color}`}
            >
              {String(value)}
            </Text>
            <Text
              className={
                largeText ? "text-sm text-slate-500" : "text-xs text-slate-500"
              }
            >
              {String(label)}
            </Text>
          </View>
        ))}
      </View>

      <Text
        accessibilityLiveRegion="polite"
        className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400"
      >
        {filtered.length} {filtered.length === 1 ? "record" : "records"}
      </Text>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentInsetAdjustmentBehavior="automatic"
        stickySectionHeadersEnabled
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 32 }}
        renderSectionHeader={({ section }) => (
          <Text className="bg-canvas pb-2 pt-4 text-sm font-bold text-slate-500">
            {section.title}
          </Text>
        )}
        renderItem={({ item }) => (
          <RecordCard record={item} highlightQuery={historyFilters.query} />
        )}
        ItemSeparatorComponent={() => <View className="h-2" />}
        ListEmptyComponent={
          <View className="items-center rounded-card border border-dashed border-line bg-white p-8">
            <Ionicons
              name="search-outline"
              size={34}
              color="#94A3B8"
              accessibilityElementsHidden
            />
            <Text className="mt-4 text-lg font-bold text-secondary">
              No matching records
            </Text>
            <Text className="mt-2 text-center text-sm leading-5 text-slate-500">
              Try another search or clear the active filters.
            </Text>
            <Pressable
              onPress={clearHistoryFilters}
              className="mt-4 min-h-11 justify-center px-4"
            >
              <Text className="font-bold text-brand-600">
                Clear all filters
              </Text>
            </Pressable>
          </View>
        }
        ListFooterComponent={
          visible.length < filtered.length ? (
            <Pressable
              onPress={() => setPage((value) => value + 1)}
              className="mt-4 min-h-14 items-center justify-center rounded-control border border-line bg-white active:opacity-75"
            >
              <Text className="font-bold text-brand-600">
                Load more records
              </Text>
            </Pressable>
          ) : undefined
        }
      />
    </View>
  );
}
