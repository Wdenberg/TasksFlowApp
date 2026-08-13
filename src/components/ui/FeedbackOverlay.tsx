import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

import { useFeedbackStore } from "@/stores/feedback.store";

export function FeedbackOverlay(): React.JSX.Element | null {
  const message = useFeedbackStore((state) => state.message);

  const clear = useFeedbackStore((state) => state.clear);

  useEffect(() => {
    if (!message) {
      return;
    }

    const timeout = setTimeout(() => {
      clear();
    }, 2400);

    return () => {
      clearTimeout(timeout);
    };
  }, [clear, message]);

  if (!message) {
    return null;
  }

  return (
    <View pointerEvents="none" style={styles.wrapper}>
      <View style={styles.banner}>
        <View style={styles.icon}>
          <Text style={styles.check}>✓</Text>
        </View>

        <Text style={styles.message}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: spacing.lg,
    right: spacing.lg,
    bottom: 90,
    alignItems: "center",
  },

  banner: {
    width: "100%",
    maxWidth: 440,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.text,
    padding: spacing.md,
  },

  icon: {
    width: 26,
    height: 26,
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
    color: colors.white,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.semibold,
  },
});
