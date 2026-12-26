import { t, useLocale, type Message } from "@/i18n";
import { ScrollView, StyleSheet, Text, Pressable } from "react-native";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

import type { TaskPeriodFilter } from "@/types/task-filter";

interface TaskPeriodFiltersProps {
  selected: TaskPeriodFilter;
  onChange: (filter: TaskPeriodFilter) => void;
}

const FILTERS: Array<{
  value: TaskPeriodFilter;
  label: Message;
}> = [
  {
    value: "RECENTLY",
    label: "Recently",
  },
  {
    value: "TODAY",
    label: "Today",
  },
  {
    value: "UPCOMING",
    label: "Upcoming",
  },
  {
    value: "LATER",
    label: "Later",
  },
];

export function TaskPeriodFilters({
  selected,
  onChange,
}: TaskPeriodFiltersProps): React.JSX.Element {
  useLocale();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      {FILTERS.map((filter) => {
        const isSelected = selected === filter.value;

        return (
          <Pressable
            key={filter.value}
            accessibilityRole="button"
            accessibilityState={{
              selected: isSelected,
            }}
            onPress={() => {
              onChange(filter.value);
            }}
            style={[styles.item, isSelected && styles.selectedItem]}
          >
            <Text style={[styles.label, isSelected && styles.selectedLabel]}>
              {t(filter.label)}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.sm,
  },

  item: {
    minHeight: 38,
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
  },

  selectedItem: {
    backgroundColor: colors.text,
  },

  label: {
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.semibold,
  },

  selectedLabel: {
    color: colors.white,
  },
});
