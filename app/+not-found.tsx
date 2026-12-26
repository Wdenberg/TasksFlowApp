import { t, useLocale } from "@/i18n";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

export default function NotFoundScreen(): React.JSX.Element {
  useLocale();
  return (
    <View style={styles.container}>
      <Text style={styles.code}>404</Text>

      <Text style={styles.title}>{t("Page not found")}</Text>

      <Text style={styles.description}>
        {t("This TaskFlow screen doesn't exist or is no longer available.")}
      </Text>

      <Pressable
        accessibilityRole="button"
        onPress={() => {
          router.replace("/");
        }}
        style={styles.button}
      >
        <Text style={styles.buttonText}>{t("Go home")}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xxl,
    backgroundColor: colors.background,
  },

  code: {
    color: colors.primary,
    fontSize: 56,
    fontWeight: fontWeights.bold,
  },

  title: {
    marginTop: spacing.sm,
    color: colors.text,
    fontSize: typography.title,
    fontWeight: fontWeights.bold,
  },

  description: {
    maxWidth: 320,
    marginTop: spacing.sm,
    color: colors.textSecondary,
    fontSize: typography.body,
    lineHeight: 22,
    textAlign: "center",
  },

  button: {
    minHeight: 50,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.xxl,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xxxl,
  },

  buttonText: {
    color: colors.white,
    fontSize: typography.body,
    fontWeight: fontWeights.semibold,
  },
});
