import { t, useLocale, type Message } from "@/i18n";
import { StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

import type { TaskStatus } from "@/types/task";

interface StatusBadgeProps {
  status: TaskStatus;
}

const STATUS_LABELS: Record<TaskStatus, Message> = {
  PENDING: "Pending",
  IN_PROGRESS: "In Progress",
  COMPLETED: "Completed task",
  CANCELLED: "Cancelled",
};

export function StatusBadge({ status }: StatusBadgeProps): React.JSX.Element {
  useLocale();
  const palette = getStatusPalette(status);

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: palette.background,
        },
      ]}
    >
      <View
        style={[
          styles.dot,
          {
            backgroundColor: palette.text,
          },
        ]}
      />

      <Text
        style={[
          styles.text,
          {
            color: palette.text,
          },
        ]}
      >
        {t(STATUS_LABELS[status])}
      </Text>
    </View>
  );
}

const getStatusPalette = (
  status: TaskStatus,
): {
  background: string;
  text: string;
} => {
  switch (status) {
    case "COMPLETED":
      return {
        background: colors.successSoft,
        text: colors.success,
      };

    case "IN_PROGRESS":
      return {
        background: colors.primarySoft,
        text: colors.primary,
      };

    case "CANCELLED":
      return {
        background: colors.dangerSoft,
        text: colors.danger,
      };

    case "PENDING":
    default:
      return {
        background: colors.warningSoft,
        text: colors.warning,
      };
  }
};

const styles = StyleSheet.create({
  badge: {
    minHeight: 28,
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: spacing.xs,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
  },

  dot: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
  },

  text: {
    fontSize: typography.caption,
    fontWeight: fontWeights.semibold,
  },
});
