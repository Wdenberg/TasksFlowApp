import { t, useLocale } from "@/i18n";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

import type { Subtask } from "@/types/task";

interface SubtaskItemProps {
  subtask: Subtask;
  disabled?: boolean;
  onToggle: (subtask: Subtask) => void;
  onDelete: (subtask: Subtask) => void;
}

export function SubtaskItem({
  subtask,
  disabled = false,
  onToggle,
  onDelete,
}: SubtaskItemProps): React.JSX.Element {
  useLocale();
  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{
          checked: subtask.completed,
          disabled,
        }}
        disabled={disabled}
        onPress={() => {
          onToggle(subtask);
        }}
        style={({ pressed }) => [
          styles.checkbox,
          subtask.completed && styles.checkboxCompleted,
          pressed && !disabled && styles.pressed,
          disabled && styles.disabled,
        ]}
      >
        {subtask.completed ? <Text style={styles.checkmark}>✓</Text> : null}
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          subtask.completed
            ? `${t("Uncheck")} ${subtask.title}`
            : `${t("Check")} ${subtask.title}`
        }
        disabled={disabled}
        onPress={() => {
          onToggle(subtask);
        }}
        style={styles.titleContainer}
      >
        <Text
          numberOfLines={3}
          style={[styles.title, subtask.completed && styles.completedTitle]}
        >
          {subtask.title}
        </Text>
      </Pressable>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t("Delete")} ${subtask.title}`}
        disabled={disabled}
        onPress={() => {
          onDelete(subtask);
        }}
        style={({ pressed }) => [
          styles.deleteButton,
          pressed && !disabled && styles.pressed,
          disabled && styles.disabled,
        ]}
      >
        <Text style={styles.deleteText}>×</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 62,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },

  checkbox: {
    width: 26,
    height: 26,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
  },

  checkboxCompleted: {
    borderColor: colors.success,
    backgroundColor: colors.success,
  },

  checkmark: {
    color: colors.white,
    fontSize: typography.caption,
    fontWeight: fontWeights.bold,
  },

  titleContainer: {
    flex: 1,
    justifyContent: "center",
  },

  title: {
    color: colors.text,
    fontSize: typography.bodySmall,
    lineHeight: 20,
  },

  completedTitle: {
    color: colors.textTertiary,
    textDecorationLine: "line-through",
  },

  deleteButton: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.dangerSoft,
  },

  deleteText: {
    marginTop: -2,
    color: colors.danger,
    fontSize: 24,
    fontWeight: fontWeights.regular,
  },

  pressed: {
    opacity: 0.7,
  },

  disabled: {
    opacity: 0.5,
  },
});
