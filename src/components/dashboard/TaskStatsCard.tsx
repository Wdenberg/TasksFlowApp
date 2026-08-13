import { StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

interface TaskStatsCardProps {
  value: number;
  label: string;
  accent: "primary" | "accent" | "success";
}

export function TaskStatsCard({
  value,
  label,
  accent,
}: TaskStatsCardProps): React.JSX.Element {
  const accentColor =
    accent === "primary"
      ? colors.primary
      : accent === "accent"
        ? colors.accent
        : colors.success;

  return (
    <View style={styles.card}>
      <View
        style={[
          styles.indicator,
          {
            backgroundColor: accentColor,
          },
        ]}
      />

      <Text style={styles.value}>{String(value).padStart(2, "0")}</Text>

      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 112,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    padding: spacing.lg,

    shadowColor: colors.black,
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.04,
    shadowRadius: 10,

    elevation: 1,
  },

  indicator: {
    width: 28,
    height: 4,
    borderRadius: radius.pill,
    marginBottom: spacing.lg,
  },

  value: {
    color: colors.text,
    fontSize: typography.titleLarge,
    fontWeight: fontWeights.bold,
  },

  label: {
    marginTop: spacing.xs,
    color: colors.textSecondary,
    fontSize: typography.caption,
    fontWeight: fontWeights.medium,
  },
});
