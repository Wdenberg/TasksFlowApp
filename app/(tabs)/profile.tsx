import { ProfilePhotoActions } from "@/components/profile/ProfilePhotoActions";
import { SecondaryButton } from "@/components/ui/SecondaryButton";
import { formatDate } from "@/utils/date";
import { LoadingState } from "@/components/ui/LoadingState";
import { PencilWriting } from "@/components/ui/PencilWriting";
import { LanguageSelector } from "@/components/ui/LanguageSelector";
import { t, useLocale } from "@/i18n";
import { useEffect } from "react";
import {
  ScrollView,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

import { useAuthStore } from "@/stores/auth.store";
import { useUserStore } from "@/stores/user.store";

import { ProfileAvatar } from "@/components/profile/ProfileAvatar";

export default function ProfileScreen(): React.JSX.Element {
  useLocale();
  const profile = useUserStore((state) => state.profile);

  const loadProfile = useUserStore((state) => state.loadProfile);

  const isLoading = useUserStore((state) => state.isLoading);

  const error = useUserStore((state) => state.error);

  const signingOut = useAuthStore((state) => state.isLoading);
  const logout = useAuthStore((state) => state.logout);

  useEffect(() => {
    if (!profile) {
      void loadProfile();
    }
  }, [loadProfile, profile]);

  if (!profile && (isLoading || !error)) return <LoadingState screen="profile" />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>{t("Profile")}</Text>

          <Text style={styles.subtitle}>{t("Manage your TaskFlow account.")}</Text>
        </View>
      </View>

      {error ? (
        <View accessibilityRole="alert" style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {profile ? (
        <View style={styles.card}>
          <ProfileAvatar profile={profile} large />

          <Text style={styles.name}>{profile.name}</Text>

          <Text style={styles.email}>{profile.email}</Text>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>{t("Member since")}</Text>

            <Text style={styles.infoValue}>{formatDate(profile.createdAt)}</Text>
          </View>
        </View>
      ) : null}

      {profile && (
        <View style={styles.actions}>
          <ProfilePhotoActions profile={profile} />
          <SecondaryButton label={t("Devices")} onPress={() => router.push("/profile/devices")} />
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/profile/edit")}
            style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}
          >
            <Text style={styles.editButtonText}>{t("Change name or email")}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/profile/edit?mode=password")}
            style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}
          >
            <Text style={styles.editButtonText}>{t("Change password")}</Text>
          </Pressable>
        </View>
      )}

      <LanguageSelector />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={signingOut ? t("Signing out...") : t("Sign out")}
        accessibilityState={{ busy: signingOut, disabled: signingOut }}
        disabled={signingOut}
        onPress={() => {
          void logout();
        }}
        style={({ pressed }) => [
          styles.logoutButton,
          signingOut && styles.signingOut,
          pressed && styles.pressed,
        ]}
      >
        {signingOut ? (
          <PencilWriting label={t("Signing out...")} />
        ) : (
          <Text style={styles.logoutText}>{t("Sign out")}</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: spacing.xxl,
    marginTop: spacing.md,
    backgroundColor: colors.background,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.lg,
    marginBottom: spacing.xxl,
  },

  headerText: {
    flex: 1,
  },

  title: {
    color: colors.text,
    fontSize: typography.titleLarge,
    fontWeight: fontWeights.bold,
  },

  subtitle: {
    marginTop: spacing.xs,
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
  },

  actions: { gap: spacing.sm, marginTop: spacing.lg },

  editButton: {
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.lg,
  },

  editButtonText: {
    color: colors.primary,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.semibold,
  },

  errorBox: {
    marginBottom: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
    padding: spacing.md,
  },

  errorText: {
    color: colors.danger,
    fontSize: typography.bodySmall,
    lineHeight: 20,
  },

  card: {
    alignItems: "center",
    borderRadius: radius.xl,
    backgroundColor: colors.primary,
    padding: spacing.xxxl,
  },

  name: {
    marginTop: spacing.lg,
    color: colors.onSlate,
    fontSize: typography.titleSmall,
    fontWeight: fontWeights.bold,
  },

  email: {
    marginTop: spacing.xs,
    color: colors.onSlateMuted,
    fontSize: typography.bodySmall,
  },

  divider: {
    width: "100%",
    height: 1,
    marginVertical: spacing.xl,
    backgroundColor: colors.tabSelected,
  },

  infoRow: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.lg,
  },

  infoLabel: {
    color: colors.onSlateMuted,
    fontSize: typography.bodySmall,
  },

  infoValue: {
    color: colors.onSlate,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.semibold,
  },

  logoutButton: {
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.xxl,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.danger,
    backgroundColor: colors.surface,
  },

  signingOut: { backgroundColor: colors.danger },

  logoutText: {
    color: colors.danger,
    fontSize: typography.body,
    fontWeight: fontWeights.semibold,
  },

  pressed: {
    opacity: 0.72,
  },
});
