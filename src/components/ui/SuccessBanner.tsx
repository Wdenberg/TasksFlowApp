import { StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

interface SuccessBannerProps {
  message: string;
}

export function SuccessBanner({
  message,
}: SuccessBannerProps): React.JSX.Element {
  return (
    <View accessibilityRole="alert" style={styles.container}>
      <View style={styles.icon}>
        <Text style={styles.check}>✓</Text>
      </View>

      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.successSoft,
    padding: spacing.md,
  },

  icon: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.success,
  },

  check: {
    color: colors.white,
    fontSize: typography.caption,
    fontWeight: fontWeights.bold,
  },

  message: {
    flex: 1,
    color: colors.success,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.semibold,
  },
});
