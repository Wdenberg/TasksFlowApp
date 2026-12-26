import { StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps): React.JSX.Element {
  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>✓</Text>
      </View>

      <Text style={styles.title}>{title}</Text>

      <Text style={styles.description}>{description}</Text>

      {actionLabel && onAction ? (
        <Text
          accessibilityRole="button"
          onPress={onAction}
          style={styles.action}
        >
          {actionLabel}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.huge,
    paddingHorizontal: spacing.xxl,
  },

  iconContainer: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },

  icon: {
    color: colors.primary,
    fontSize: typography.title,
    fontWeight: fontWeights.bold,
  },

  title: {
    marginTop: spacing.lg,
    color: colors.text,
    fontSize: typography.bodyLarge,
    fontWeight: fontWeights.bold,
    textAlign: "center",
  },

  description: {
    maxWidth: 300,
    marginTop: spacing.sm,
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
    lineHeight: 20,
    textAlign: "center",
  },

  action: {
    marginTop: spacing.lg,
    color: colors.accentText,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.semibold,
  },
});
