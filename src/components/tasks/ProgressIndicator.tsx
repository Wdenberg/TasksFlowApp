import { t, useLocale } from "@/i18n";
import { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

interface ProgressIndicatorProps {
  percentage: number;
  compact?: boolean;
  onDark?: boolean;
}

export function ProgressIndicator({
  percentage,
  compact = false,
  onDark = false,
}: ProgressIndicatorProps): React.JSX.Element {
  useLocale();
  const normalizedPercentage = Math.max(0, Math.min(100, percentage));

  const animatedValue = useRef(
    new Animated.Value(normalizedPercentage),
  ).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: normalizedPercentage,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [animatedValue, normalizedPercentage]);

  const widthInterpolation = animatedValue.interpolate({
    inputRange: [0, 100],
    outputRange: ["0%", "100%"],
  });

  return (
    <View style={[styles.container, compact && styles.compactContainer]}>
      <View style={styles.header}>
        <Text style={[styles.label, onDark && styles.lightText]}>{t("Progress")}</Text>

        <Text style={[styles.percentage, onDark && styles.lightText]}>
          {Math.round(normalizedPercentage)}%
        </Text>
      </View>

      <View style={styles.track}>
        <Animated.View
          style={[
            styles.fill,
            {
              width: widthInterpolation,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: spacing.sm,
  },

  compactContainer: {
    gap: spacing.xs,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  label: {
    color: colors.textSecondary,
    fontSize: typography.caption,
    fontWeight: fontWeights.medium,
  },

  percentage: {
    color: colors.text,
    fontSize: typography.caption,
    fontWeight: fontWeights.bold,
  },

  lightText: { color: colors.onSlate },

  track: {
    height: 6,
    overflow: "hidden",
    borderRadius: radius.pill,
    backgroundColor: colors.border,
  },

  fill: {
    height: "100%",
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
});
