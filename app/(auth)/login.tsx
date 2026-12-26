import { t, useLocale } from "@/i18n";
import { useEffect, useState } from "react";
import {
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { TextInput } from "@/components/ui/TextInput";

import { useAuthStore } from "@/stores/auth.store";
import { validateEmail, validatePassword } from "@/utils/validation";

export default function LoginScreen(): React.JSX.Element {
  const locale = useLocale();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [emailError, setEmailError] = useState<string | undefined>();

  const [passwordError, setPasswordError] = useState<string | undefined>();

  const login = useAuthStore((state) => state.login);

  const clearError = useAuthStore((state) => state.clearError);

  const isLoading = useAuthStore((state) => state.isLoading);

  const error = useAuthStore((state) => state.error);

  useEffect(() => {
    clearError();
    setEmailError(undefined);
    setPasswordError(undefined);
  }, [clearError, locale]);

  const handleLogin = async (): Promise<void> => {
    setEmailError(undefined);
    setPasswordError(undefined);
    clearError();

    const emailValidation = validateEmail(email);
    const passwordValidation = validatePassword(password);

    let hasError = false;

    if (!emailValidation.isValid) {
      setEmailError(emailValidation.message);
      hasError = true;
    }

    if (!passwordValidation.isValid) {
      setPasswordError(passwordValidation.message);
      hasError = true;
    }

    if (hasError) {
      return;
    }

    Keyboard.dismiss();
    await login({
      email: email.trim(),
      password,
    });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.container}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brandContainer}>
          <Image source={require("../../assets/splash-icon.png")} style={styles.logo} />

          <Text style={styles.brand}>Task Flow</Text>

          <Text style={styles.subtitle}>
            {t("Organize your work. Focus on what matters.")}
          </Text>
        </View>

        <View style={styles.form}>
          <View style={styles.heading}>
            <Text style={styles.title}>{t("Welcome back")}</Text>

            <Text style={styles.description}>
              {t("Sign in to continue to your tasks.")}
            </Text>
          </View>

          {error ? (
            <View accessibilityRole="alert" style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <TextInput
            label={t("Email")}
            value={email}
            onChangeText={setEmail}
            placeholder={t("you@example.com")}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            editable={!isLoading}
            error={emailError}
          />

          <TextInput
            label={t("Password")}
            value={password}
            onChangeText={setPassword}
            placeholder={t("Enter your password")}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="password"
            editable={!isLoading}
            error={passwordError}
          />

          <PrimaryButton
            label={t("Sign in")}
            onPress={() => {
              void handleLogin();
            }}
            loading={isLoading}
            writingLabel={t("Signing in...")}
          />

          <View style={styles.registerRow}>
            <Text style={styles.registerText}>{t("Don't have an account?")}</Text>

            <Pressable
              accessibilityRole="link"
              disabled={isLoading}
              onPress={() => {
                clearError();
                router.push("/(auth)/register");
              }}
            >
              <Text style={styles.registerLink}>{t("Create account")}</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: spacing.xxl,
  },

  brandContainer: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: spacing.xl,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    alignItems: "center",
    marginBottom: spacing.xxxl,
  },

  logo: { width: 72, height: 72, marginBottom: spacing.sm },

  brand: {
    color: colors.white,
    fontSize: typography.titleLarge,
    fontWeight: fontWeights.bold,
  },

  subtitle: {
    maxWidth: 290,
    marginTop: spacing.sm,
    color: colors.onSlate,
    fontSize: typography.bodySmall,
    lineHeight: 20,
    textAlign: "center",
  },

  form: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    gap: spacing.lg,
  },

  heading: {
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },

  title: {
    color: colors.text,
    fontSize: typography.title,
    fontWeight: fontWeights.bold,
  },

  description: {
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
    lineHeight: 20,
  },

  errorBox: {
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
    padding: spacing.md,
  },

  errorText: {
    color: colors.danger,
    fontSize: typography.bodySmall,
    lineHeight: 20,
  },

  registerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.xs,
    marginTop: spacing.sm,
  },

  registerText: {
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
  },

  registerLink: {
    color: colors.accentText,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.semibold,
  },
});
