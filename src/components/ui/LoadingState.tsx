import { ActivityIndicator, StyleSheet, View } from "react-native";

import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";

interface LoadingStateProps {
  compact?: boolean;
}

export function LoadingState({
  compact = false,
}: LoadingStateProps): React.JSX.Element {
  return (
    <View style={[styles.container, compact && styles.compact]}>
      <ActivityIndicator color={colors.primary} size="small" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 180,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: spacing.xxl,
  },

  compact: {
    minHeight: 80,
  },
});
