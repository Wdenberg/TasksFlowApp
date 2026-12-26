import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";

import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { SecondaryButton } from "@/components/ui/SecondaryButton";
import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { typography } from "@/constants/typography";
import { t, useLocale } from "@/i18n";
import { sessionClient } from "@/services/api";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import type { DeviceSession } from "@/types/auth";
import { getApiError } from "@/utils/api-error";
import { formatDateTime } from "@/utils/date";

export default function DevicesScreen() {
  useLocale();
  const [devices, setDevices] = useState<DeviceSession[]>([]);
  const [target, setTarget] = useState<string>();
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const logout = useAuthStore(state => state.logout);
  const current = sessionClient.getSessionId();

  async function load() {
    setError("");
    setBusy(true);
    try {
      setDevices(await authService.listDevices());
    } catch (cause) {
      setError(getApiError(cause).message);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => { void load(); }, []);

  async function revoke() {
    if (busy || !target) return;
    setBusy(true);
    setError("");
    try {
      if (target === "all" || target === current) {
        if (!await logout(target === "all")) setError(useAuthStore.getState().error ?? "");
      } else {
        await authService.revokeDevice(target);
        await load();
      }
    } catch (cause) {
      setError(getApiError(cause).message);
    } finally {
      setBusy(false);
      setTarget(undefined);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.screen}>
      <Text style={styles.title}>{t("Devices")}</Text>
      <SecondaryButton label={t("Go back")} onPress={() => router.back()} />
      {busy && <ActivityIndicator color={colors.primary} />}
      {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      {!!error && <SecondaryButton label={t("Try again")} disabled={busy} onPress={() => void load()} />}
      {devices.map(device => (
        <View key={device.id} style={styles.device}>
          <Text style={styles.name}>{device.deviceName || device.userAgent || t("Unknown device")}</Text>
          {device.id === current && <Text>{t("This device")}</Text>}
          <Text>{t("Signed in")} · {formatDateTime(device.createdAt)}</Text>
          <Text>{t("Expires")} · {formatDateTime(device.expiryDate)}</Text>
          {device.ipAddress && <Text>IP · {device.ipAddress}</Text>}
          {device.active
            ? <SecondaryButton label={t("Sign out")} disabled={busy} onPress={() => setTarget(device.id)} />
            : <Text>{device.revoked ? t("Signed out") : t("Expired")}</Text>}
        </View>
      ))}
      <SecondaryButton label={t("Sign out on all devices")} destructive disabled={busy} onPress={() => setTarget("all")} />
      <ConfirmDialog visible={!!target} title={t("Sign out")} confirmLabel={t("Sign out")} writingLabel={t("Signing out...")}
        message={target === "all" ? t("Sign out on all devices?") : t("Sign out on this device?")}
        destructive loading={busy} onCancel={() => setTarget(undefined)} onConfirm={() => void revoke()} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flexGrow: 1, backgroundColor: colors.background, padding: spacing.xxl, gap: spacing.lg },
  title: { color: colors.text, fontSize: typography.titleLarge, fontWeight: "bold" },
  device: { padding: spacing.lg, gap: spacing.sm, backgroundColor: colors.surface, borderRadius: 12 },
  name: { color: colors.text, fontSize: typography.body, fontWeight: "bold" },
  error: { color: colors.danger },
});
