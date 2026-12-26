import { t, useLocale } from "@/i18n";
import { useEffect, useState } from "react";
import {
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

export default function RegisterScreen(): React.JSX.Element {
  useLocale();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [nameError, setNameError] = useState<string | undefined>();

  const [emailError, setEmailError] = useState<string | undefined>();

  const [passwordError, setPasswordError] = useState<string | undefined>();

  const register = useAuthStore((state) => state.register);

  const clearError = useAuthStore((state) => state.clearError);

  const isLoading = useAuthStore((state) => state.isLoading);

  const error = useAuthStore((state) => state.error);

  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleRegister = async (): Promise<void> => {
    setNameError(undefined);
    setEmailError(undefined);
    setPasswordError(undefined);
    clearError();

    let hasError = false;

    const normalizedName = name.trim();

    if (!normalizedName) {
      setNameError(t("Enter your name."));
      hasError = true;
    }

    const emailValidation = validateEmail(email);

    if (!emailValidation.isValid) {
      setEmailError(emailValidation.message);
      hasError = true;
    }

    const passwordValidation = validatePassword(password);

    if (!passwordValidation.isValid) {
      setPasswordError(passwordValidation.message);
      hasError = true;
    }

    if (hasError) {
      return;
    }

    const success = await register({
      name: normalizedName,
      email: email.trim(),
      password,
    });

    if (success) {
      router.replace("/(auth)/login");
    }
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
        <View style={styles.form}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("Back to sign in")}
            onPress={() => {
              clearError();
              router.back();
            }}
          >
            <Text style={styles.back}>{t("← Back")}</Text>
          </Pressable>

          <View style={styles.heading}>
            <Text style={styles.title}>{t("Create your account")}</Text>

            <Text style={styles.description}>
              {t("Start organizing your work with TaskFlow.")}
            </Text>
          </View>

          {error ? (
            <View accessibilityRole="alert" style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <TextInput
            label={t("Name")}
            value={name}
            onChangeText={setName}
            placeholder={t("Your name")}
            autoCapitalize="words"
            autoComplete="name"
            error={nameError}
          />

          <TextInput
            label={t("Email")}
            value={email}
            onChangeText={setEmail}
            placeholder={t("you@example.com")}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            error={emailError}
          />

          <TextInput
            label={t("Password")}
            value={password}
            onChangeText={setPassword}
            placeholder={t("Minimum 8 characters")}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="password"
            error={passwordError}
          />

          <Text style={styles.passwordHint}>
            {t("Your password must contain at least 8 characters.")}
          </Text>

          <PrimaryButton
            label={t("Create account")}
            onPress={() => {
              void handleRegister();
            }}
            loading={isLoading}
          />

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>{t("Already have an account?")}</Text>

            <Pressable
              accessibilityRole="link"
              onPress={() => {
                clearError();
                router.replace("/(auth)/login");
              }}
            >
              <Text style={styles.loginLink}>{t("Sign in")}</Text>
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

  form: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    gap: spacing.lg,
  },

  back: {
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.semibold,
    marginBottom: spacing.md,
  },

  heading: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: spacing.xl,
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },

  title: {
    color: colors.white,
    fontSize: typography.title,
    fontWeight: fontWeights.bold,
  },

  description: {
    color: colors.onSlate,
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

  passwordHint: {
    color: colors.textTertiary,
    fontSize: typography.caption,
    lineHeight: 18,
    marginTop: -spacing.sm,
  },

  loginRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.xs,
  },

  loginText: {
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
  },

  loginLink: {
    color: colors.accentText,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.semibold,
  },
});
