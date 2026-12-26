import { t, useLocale, type Message } from "@/i18n";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

import type { TaskPriority } from "@/types/task";

interface PrioritySelectorProps {
  value: TaskPriority;
  onChange: (priority: TaskPriority) => void;
  disabled?: boolean;
}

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

export function PrioritySelector({
  value,
  onChange,
  disabled = false,
}: PrioritySelectorProps): React.JSX.Element {
  useLocale();
  return (
    <View style={styles.container}>
      {PRIORITIES.map((priority) => {
        const selected = value === priority.value;

        return (
          <Pressable
            key={priority.value}
            accessibilityRole="radio"
            accessibilityState={{
              selected,
              disabled,
            }}
            disabled={disabled}
            onPress={() => {
              onChange(priority.value);
            }}
            style={({ pressed }) => [
              styles.option,
              selected && styles.selectedOption,
              pressed && !disabled && styles.pressed,
              disabled && styles.disabled,
            ]}
          >
            <Text style={[styles.label, selected && styles.selectedLabel]}>
              {t(priority.label)}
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
    minWidth: 72,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
  },

  selectedOption: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },

  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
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
