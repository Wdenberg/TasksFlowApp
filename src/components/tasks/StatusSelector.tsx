import { t, useLocale, type Message } from "@/i18n";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

import type { TaskStatus } from "@/types/task";

interface StatusSelectorProps {
  value: TaskStatus;
  onChange: (status: TaskStatus) => void;
  disabled?: boolean;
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
    label: "Completed task",
  },
  {
    value: "CANCELLED",
    label: "Cancelled",
  },
];

export function StatusSelector({
  value,
  onChange,
  disabled = false,
}: StatusSelectorProps): React.JSX.Element {
  useLocale();
  return (
    <View style={styles.container}>
      {STATUSES.map((status) => {
        const selected = status.value === value;

        return (
          <Pressable
            key={status.value}
            accessibilityRole="radio"
            accessibilityState={{
              selected,
              disabled,
            }}
            disabled={disabled}
            onPress={() => {
              onChange(status.value);
            }}
            style={({ pressed }) => [
              styles.option,
              selected && styles.selectedOption,
              pressed && !disabled && styles.pressed,
              disabled && styles.disabled,
            ]}
          >
            <Text style={[styles.label, selected && styles.selectedLabel]}>
              {t(status.label)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },

  option: {
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
  },

  selectedOption: {
    borderColor: colors.text,
    backgroundColor: colors.text,
  },

  pressed: {
    opacity: 0.8,
  },

  disabled: {
    opacity: 0.55,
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
