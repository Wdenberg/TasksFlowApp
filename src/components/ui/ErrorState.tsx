import { t, useLocale } from "@/i18n";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

interface ErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function ErrorState({
  message,
  onRetry,
}: ErrorStateProps): React.JSX.Element {
  useLocale();
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{t("Something went wrong")}</Text>

      <Text style={styles.message}>{message}</Text>

      <Pressable
        accessibilityRole="button"
        onPress={onRetry}
        style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      >
        <Text style={styles.buttonText}>{t("Try again")}</Text>
      </Pressable>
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

  title: {
    color: colors.text,
    fontSize: typography.bodyLarge,
    fontWeight: fontWeights.bold,
    textAlign: "center",
  },

  message: {
    maxWidth: 320,
    marginTop: spacing.sm,
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
    lineHeight: 20,
    textAlign: "center",
  },

  button: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
  },

  pressed: {
    opacity: 0.8,
  },

  buttonText: {
    color: colors.white,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.semibold,
  },
});
