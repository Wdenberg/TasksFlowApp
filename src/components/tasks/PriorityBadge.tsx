import { t, useLocale, type Message } from "@/i18n";
import { StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

import type { TaskPriority } from "@/types/task";

interface PriorityBadgeProps {
  priority: TaskPriority;
}

const PRIORITY_LABELS: Record<TaskPriority, Message> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};

export function PriorityBadge({
  priority,
}: PriorityBadgeProps): React.JSX.Element {
  useLocale();
  const palette = getPriorityPalette(priority);

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: palette.background,
        },
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            color: palette.text,
          },
        ]}
      >
        {t(PRIORITY_LABELS[priority])}
      </Text>
    </View>
  );
}

const getPriorityPalette = (
  priority: TaskPriority,
): {
  background: string;
  text: string;
} => {
  switch (priority) {
    case "URGENT":
      return {
        background: colors.dangerSoft,
        text: colors.danger,
      };

    case "HIGH":
      return {
        background: colors.warningSoft,
        text: colors.warning,
      };

    case "MEDIUM":
      return {
        background: colors.primarySoft,
        text: colors.primary,
      };

    case "LOW":
    default:
      return {
        background: colors.successSoft,
        text: colors.success,
      };
  }
};

const styles = StyleSheet.create({
  badge: {
    minHeight: 28,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
  },

  text: {
    fontSize: typography.caption,
    fontWeight: fontWeights.semibold,
  },
});
