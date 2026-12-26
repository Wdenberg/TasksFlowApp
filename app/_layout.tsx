import * as SplashScreen from "expo-splash-screen";
import { useTaskReminders } from "@/hooks/useTaskReminders";
import { LaunchSplash } from "@/components/ui/LaunchSplash";
import { t, useLocale } from "@/i18n";
import { useEffect } from "react";
import { SessionLoading } from "@/components/ui/SessionLoading";
import { StyleSheet, View } from "react-native";
import { Stack, type ErrorBoundaryProps } from "expo-router";

import { colors } from "@/constants/colors";

import { authEvents } from "@/services/auth-events";

import { useAuthStore } from "@/stores/auth.store";
import { useTaskStore } from "@/stores/task.store";
import { useUserStore } from "@/stores/user.store";

import { Pressable, Text } from "react-native";

import { router } from "expo-router";

import { FeedbackOverlay } from "@/components/ui/FeedbackOverlay";

void SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  initialRouteName: "index",
};

export function ErrorBoundary({
  error,
  retry,
}: ErrorBoundaryProps): React.JSX.Element {
  useLocale();
  return (
    <View style={styles.errorContainer}>
      <View style={styles.errorIcon}>
        <TextErrorIcon />
      </View>

      <TextErrorTitle />

      <TextErrorDescription message={error.message} />

      <View style={styles.errorActions}>
        <PressableErrorAction
          label={t("Try again")}
          onPress={() => {
            void retry();
          }}
          primary
        />

        <PressableErrorAction
          label={t("Go home")}
          onPress={() => {
            router.replace("/");
          }}
        />
      </View>
    </View>
  );
}

function TextErrorIcon(): React.JSX.Element {
  return <Text style={styles.errorIconText}>!</Text>;
}

function TextErrorTitle(): React.JSX.Element {
  useLocale();
  return <Text style={styles.errorTitle}>{t("Something went wrong")}</Text>;
}

interface TextErrorDescriptionProps {
  message: string;
}

function TextErrorDescription({
  message,
}: TextErrorDescriptionProps): React.JSX.Element {
  useLocale();
  return (
    <Text style={styles.errorDescription}>
      {message || t("The screen could not be loaded. Please try again.")}
    </Text>
  );
}

interface PressableErrorActionProps {
  label: string;
  onPress: () => void;
  primary?: boolean;
}

function PressableErrorAction({
  label,
  onPress,
  primary = false,
}: PressableErrorActionProps): React.JSX.Element {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.errorButton, primary && styles.errorPrimaryButton]}
    >
      <Text
        style={[
          styles.errorButtonText,
          primary && styles.errorPrimaryButtonText,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export default function RootLayout(): React.JSX.Element {
  useTaskReminders();
  const initialize = useAuthStore((state) => state.initialize);

  const handleSessionExpired = useAuthStore(
    (state) => state.handleSessionExpired,
  );

  const isHydrating = useAuthStore((state) => state.isHydrating);

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  useEffect(() => {
    return authEvents.subscribe(() => {
      handleSessionExpired();
    });
  }, [handleSessionExpired]);

  useEffect(() => {
    if (!isAuthenticated) {
      useTaskStore.getState().clearTasks();
      useUserStore.getState().clearProfile();
    }
  }, [isAuthenticated]);

  return (
    <View style={styles.root}>
      {!isHydrating && (
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: {
              backgroundColor: colors.background,
            },
          }}
        >
          <Stack.Screen name="index" />

          <Stack.Protected guard={!isAuthenticated}>
            <Stack.Screen name="(auth)" />
          </Stack.Protected>

          <Stack.Protected guard={isAuthenticated}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="profile/edit" />
            <Stack.Screen name="profile/devices" />
          </Stack.Protected>
        </Stack>
      )}
      <SessionLoading />

      <FeedbackOverlay />
      <LaunchSplash />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },

  errorContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
    padding: 24,
  },

  errorIcon: {
    width: 64,
    height: 64,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    backgroundColor: colors.dangerSoft,
  },

  errorIconText: {
    color: colors.danger,
    fontSize: 28,
    fontWeight: "700",
  },

  errorTitle: {
    marginTop: 24,
    color: colors.text,
    fontSize: 24,
    fontWeight: "700",
    textAlign: "center",
  },

  errorDescription: {
    maxWidth: 340,
    marginTop: 8,
    color: colors.textSecondary,
    fontSize: 16,
    lineHeight: 24,
    textAlign: "center",
  },

  errorActions: {
    width: "100%",
    maxWidth: 360,
    marginTop: 24,
    gap: 12,
  },

  errorButton: {
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    backgroundColor: colors.surface,
  },

  errorPrimaryButton: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },

  errorButtonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "600",
  },

  errorPrimaryButtonText: {
    color: colors.white,
  },
});
