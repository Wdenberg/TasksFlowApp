import { LoadingState } from "@/components/ui/LoadingState";
import { t, useLocale } from "@/i18n";
import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { TextInput } from "@/components/ui/TextInput";

import { useAuthStore } from "@/stores/auth.store";
import { useFeedbackStore } from "@/stores/feedback.store";
import { useUserStore } from "@/stores/user.store";

import { validateEmail, validatePassword } from "@/utils/validation";

export default function EditProfileScreen(): React.JSX.Element {
  useLocale();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const changingPassword = mode === "password";
  const logout = useAuthStore((state) => state.logout);
  const showFeedback = useFeedbackStore((state) => state.show);
  const [confirmation, setConfirmation] = useState("");
  const [confirmationError, setConfirmationError] = useState<string>();
  const profile = useUserStore((state) => state.profile);

  const loadProfile = useUserStore((state) => state.loadProfile);

  const updateProfile = useUserStore((state) => state.updateProfile);

  const isLoading = useUserStore((state) => state.isLoading);

  const isUpdating = useUserStore((state) => state.isUpdating);

  const error = useUserStore((state) => state.error);

  const clearError = useUserStore((state) => state.clearError);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [nameError, setNameError] = useState<string | undefined>();

  const [emailError, setEmailError] = useState<string | undefined>();

  const [passwordError, setPasswordError] = useState<string | undefined>();

  useEffect(() => {
    if (!profile) {
      void loadProfile();
    }
  }, [loadProfile, profile]);

  useEffect(() => {
    if (!profile) {
      return;
    }

    setName(profile.name);
    setEmail(profile.email);
  }, [profile]);

  const handleUpdate = async (): Promise<void> => {
    clearError();

    setNameError(undefined);
    setEmailError(undefined);
    setPasswordError(undefined);

    setConfirmationError(undefined);
    if (!profile || isUpdating) return;

    if (changingPassword) {
      const validation = validatePassword(password);
      if (!password.trim() || !validation.isValid) {
        setPasswordError(validation.message ?? t("Enter a new password."));
        return;
      }
      if (confirmation !== password) {
        setConfirmationError(t("Passwords do not match."));
        return;
      }

      const success = await updateProfile({
        name: profile.name,
        email: profile.email,
        password,
      });
      if (success) {
        setPassword("");
        setConfirmation("");
        await logout();
        showFeedback(t("Password changed. Sign in again."));
      }
      return;
    }

    const validation = validateEmail(email.trim());
    if (!name.trim()) setNameError(t("Enter your name."));
    if (!validation.isValid) setEmailError(validation.message);
    if (!name.trim() || !validation.isValid) return;

    if (await updateProfile({ name: name.trim(), email: email.trim() })) {
      showFeedback(t("Profile updated."));
      router.back();
    }
  };

  if (!profile && (isLoading || !error)) {
    return <LoadingState screen="profileForm" />;
  }

  if (!profile) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>
          {t("Could not load your profile.")}
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.eyebrow}>{t("Profile").toUpperCase()}</Text>

            <Text style={styles.title}>{changingPassword ? t("Change password") : t("Edit profile")}</Text>

            <Text style={styles.subtitle}>
              {changingPassword
                ? t("Changing your password signs you out on all devices.")
                : t("Keep your TaskFlow account information up to date.")}
            </Text>
          </View>

          <Text
            accessibilityRole="button"
            accessibilityLabel={t("Close")}
            disabled={isUpdating}
            onPress={() => {
              router.back();
            }}
            style={styles.close}
          >
            ×
          </Text>
        </View>

        {error ? (
          <View accessibilityRole="alert" style={styles.errorBox}>
            <Text style={styles.errorBoxText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.form}>
          {changingPassword ? (
            <>
              <TextInput
                label={t("New password")}
                value={password}
                onChangeText={setPassword}
                placeholder={t("Minimum 8 characters")}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="new-password"
                editable={!isUpdating}
                error={passwordError}
              />
              <TextInput
                label={t("Confirm new password")}
                value={confirmation}
                onChangeText={setConfirmation}
                secureTextEntry
                autoCapitalize="none"
                autoComplete="new-password"
                editable={!isUpdating}
                error={confirmationError}
              />
            </>
          ) : (
            <>
              <TextInput
                label={t("Name")}
                value={name}
                onChangeText={setName}
                placeholder={t("Your name")}
                autoCapitalize="words"
                autoComplete="name"
                editable={!isUpdating}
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
                editable={!isUpdating}
                error={emailError}
              />
            </>
          )}

          <PrimaryButton
            label={changingPassword ? t("Change password") : t("Save Changes")}
            onPress={() => {
              void handleUpdate();
            }}
            loading={isUpdating}
            disabled={isUpdating}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },

  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.xxl,
    backgroundColor: colors.background,
  },

  errorText: {
    color: colors.danger,
    fontSize: typography.body,
    textAlign: "center",
  },

  content: {
    padding: spacing.xxl,
    paddingBottom: spacing.giant,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.lg,
    marginBottom: spacing.xxl,
  },

  eyebrow: {
    color: colors.primary,
    fontSize: typography.caption,
    fontWeight: fontWeights.bold,
    letterSpacing: 1.2,
  },

  title: {
    marginTop: spacing.sm,
    color: colors.text,
    fontSize: typography.titleLarge,
    fontWeight: fontWeights.bold,
  },

  subtitle: {
    maxWidth: 320,
    marginTop: spacing.xs,
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
    lineHeight: 20,
  },

  close: {
    width: 42,
    height: 42,
    textAlign: "center",
    textAlignVertical: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    color: colors.textSecondary,
    fontSize: 30,
  },

  errorBox: {
    marginBottom: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
    padding: spacing.md,
  },

  errorBoxText: {
    color: colors.danger,
    fontSize: typography.bodySmall,
    lineHeight: 20,
  },

  form: {
    gap: spacing.xl,
  },
});
