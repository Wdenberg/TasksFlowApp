import { t, useLocale, type Message } from "@/i18n";
import { ScrollView, StyleSheet, Text, Pressable, View } from "react-native";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

import type { TaskPriority, TaskStatus } from "@/types/task";

type FilterKind = "ALL" | "STATUS" | "PRIORITY";

interface TaskServerFiltersProps {
  selectedKind: FilterKind;
  selectedValue: string | null;
  loading?: boolean;
  onSelectAll: () => void;
  onSelectStatus: (status: TaskStatus) => void;
  onSelectPriority: (priority: TaskPriority) => void;
}

const STATUSES: Array<{
  value: TaskStatus;
  label: Message;
}> = [
  {
    value: "PENDING",
    label: "Pending",
  },
  {
    value: "IN_PROGRESS",
    label: "In Progress",
  },
  {
    value: "COMPLETED",
    label: "Completed",
  },
  {
    value: "CANCELLED",
    label: "Cancelled",
  },
];

const PRIORITIES: Array<{
  value: TaskPriority;
  label: Message;
}> = [
  {
    value: "LOW",
    label: "Low",
  },
  {
    value: "MEDIUM",
    label: "Medium",
  },
  {
    value: "HIGH",
    label: "High",
  },
  {
    value: "URGENT",
    label: "Urgent",
  },
];

export function TaskServerFilters({
  selectedKind,
  selectedValue,
  loading = false,
  onSelectAll,
  onSelectStatus,
  onSelectPriority,
}: TaskServerFiltersProps): React.JSX.Element {
  useLocale();
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>{t("Filter by status")}</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        <FilterChip
          label={t("All")}
          selected={selectedKind === "ALL"}
          disabled={loading}
          onPress={onSelectAll}
        />

        {STATUSES.map((status) => (
          <FilterChip
            key={status.value}
            label={t(status.label)}
            selected={
              selectedKind === "STATUS" && selectedValue === status.value
            }
            disabled={loading}
            onPress={() => {
              onSelectStatus(status.value);
            }}
          />
        ))}
      </ScrollView>

      <Text style={styles.sectionTitle}>{t("Filter by priority")}</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.row}
      >
        {PRIORITIES.map((priority) => (
          <FilterChip
            key={priority.value}
            label={t(priority.label)}
            selected={
              selectedKind === "PRIORITY" && selectedValue === priority.value
            }
            disabled={loading}
            onPress={() => {
              onSelectPriority(priority.value);
            }}
          />
        ))}
      </ScrollView>
    </View>
  );
}

interface FilterChipProps {
  label: string;
  selected: boolean;
  disabled: boolean;
  onPress: () => void;
}

function FilterChip({
  label,
  selected,
  disabled,
  onPress,
}: FilterChipProps): React.JSX.Element {
  useLocale();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{
        selected,
        disabled,
      }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.selectedChip,
        pressed && !disabled && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.chipText, selected && styles.selectedChipText]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },

  sectionTitle: {
    marginTop: spacing.sm,
    color: colors.text,
    fontSize: typography.caption,
    fontWeight: fontWeights.bold,
    letterSpacing: 0.3,
  },

  row: {
    gap: spacing.sm,
    paddingRight: spacing.lg,
  },

  chip: {
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
  },

  selectedChip: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },

  chipText: {
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.semibold,
  },

  selectedChipText: {
    color: colors.white,
  },

  pressed: {
    opacity: 0.8,
  },

  disabled: {
    opacity: 0.55,
  },
});
