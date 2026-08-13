import { useEffect } from "react";
import {
  ActivityIndicator,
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

import { getInitials } from "@/utils/format";

export default function ProfileScreen(): React.JSX.Element {
  const profile = useUserStore((state) => state.profile);

  const loadProfile = useUserStore((state) => state.loadProfile);

  const isLoading = useUserStore((state) => state.isLoading);

  const error = useUserStore((state) => state.error);

  const logout = useAuthStore((state) => state.logout);

  useEffect(() => {
    if (!profile) {
      void loadProfile();
    }
  }, [loadProfile, profile]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Profile</Text>

          <Text style={styles.subtitle}>Manage your TaskFlow account.</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          onPress={() => {
            router.push("/profile/edit");
          }}
          style={({ pressed }) => [
            styles.editButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.editButtonText}>Edit</Text>
        </Pressable>
      </View>

      {isLoading && !profile ? (
        <ActivityIndicator style={styles.loader} color={colors.primary} />
      ) : null}

      {error ? (
        <View accessibilityRole="alert" style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      ) : null}

      {profile ? (
        <View style={styles.card}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(profile.name)}</Text>
          </View>

          <Text style={styles.name}>{profile.name}</Text>

          <Text style={styles.email}>{profile.email}</Text>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Account</Text>

            <Text style={styles.infoValue}>TaskFlow member</Text>
          </View>
        </View>
      ) : null}

      <Pressable
        accessibilityRole="button"
        onPress={() => {
          void logout();
        }}
        style={({ pressed }) => [
          styles.logoutButton,
          pressed && styles.pressed,
        ]}
      >
        <Text style={styles.logoutText}>Sign out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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

  loader: {
    marginTop: spacing.xxl,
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
    backgroundColor: colors.surface,
    padding: spacing.xxxl,
  },

  avatar: {
    width: 80,
    height: 80,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },

  avatarText: {
    color: colors.primary,
    fontSize: typography.title,
    fontWeight: fontWeights.bold,
  },

  name: {
    marginTop: spacing.lg,
    color: colors.text,
    fontSize: typography.titleSmall,
    fontWeight: fontWeights.bold,
  },

  email: {
    marginTop: spacing.xs,
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
  },

  divider: {
    width: "100%",
    height: 1,
    marginVertical: spacing.xl,
    backgroundColor: colors.divider,
  },

  infoRow: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.lg,
  },

  infoLabel: {
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
  },

  infoValue: {
    color: colors.text,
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

  logoutText: {
    color: colors.danger,
    fontSize: typography.body,
    fontWeight: fontWeights.semibold,
  },

  pressed: {
    opacity: 0.72,
  },
});
