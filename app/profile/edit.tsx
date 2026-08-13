import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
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

import { useUserStore } from "@/stores/user.store";

import { validateEmail, validatePassword } from "@/utils/validation";

export default function EditProfileScreen(): React.JSX.Element {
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

    let hasError = false;

    const normalizedName = name.trim();

    if (!normalizedName) {
      setNameError("Informe seu nome.");
      hasError = true;
    }

    const emailValidation = validateEmail(email);

    if (!emailValidation.isValid) {
      setEmailError(emailValidation.message);
      hasError = true;
    }

    /*
     * A API define password como string no request.
     * Para evitar enviar uma senha vazia ou inválida,
     * exigimos no mínimo 8 caracteres.
     */
    const passwordValidation = validatePassword(password);

    if (!passwordValidation.isValid) {
      setPasswordError(passwordValidation.message);
      hasError = true;
    }

    if (hasError) {
      return;
    }

    const success = await updateProfile({
      name: normalizedName,
      email: email.trim(),
      password,
    });

    if (success) {
      router.back();
    }
  };

  if (isLoading && !profile) {
    return (
      <View style={styles.centered}>
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>
          Não foi possível carregar seu perfil.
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
          <View>
            <Text style={styles.eyebrow}>PROFILE</Text>

            <Text style={styles.title}>Edit profile</Text>

            <Text style={styles.subtitle}>
              Keep your TaskFlow account information up to date.
            </Text>
          </View>

          <Text
            accessibilityRole="button"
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
          <TextInput
            label="Name"
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            autoCapitalize="words"
            autoComplete="name"
            editable={!isUpdating}
            error={nameError}
          />

          <TextInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            editable={!isUpdating}
            error={emailError}
          />

          <View style={styles.passwordSection}>
            <Text style={styles.sectionTitle}>Change password</Text>

            <Text style={styles.sectionDescription}>
              Enter your password to save the profile changes.
            </Text>

            <TextInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="Minimum 8 characters"
              secureTextEntry
              autoCapitalize="none"
              autoComplete="password"
              editable={!isUpdating}
              error={passwordError}
            />
          </View>

          <PrimaryButton
            label="Save Changes"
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

  loadingText: {
    color: colors.textSecondary,
    fontSize: typography.body,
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

  passwordSection: {
    gap: spacing.sm,
  },

  sectionTitle: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: fontWeights.bold,
  },

  sectionDescription: {
    color: colors.textSecondary,
    fontSize: typography.caption,
    lineHeight: 18,
  },
});
