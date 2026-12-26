import { PencilWriting } from "./PencilWriting";
import { t, useLocale } from "@/i18n";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  writingLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = t("Confirm"),
  writingLabel,
  cancelLabel = t("Cancel"),
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps): React.JSX.Element {
  useLocale();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>{title}</Text>

          <Text style={styles.message}>{message}</Text>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              disabled={loading}
              onPress={onCancel}
              style={({ pressed }) => [
                styles.cancelButton,
                pressed && !loading && styles.pressed,
                loading && styles.disabled,
              ]}
            >
              <Text style={styles.cancelText}>{cancelLabel}</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={loading ? writingLabel ?? t("Deleting...") : confirmLabel}
              accessibilityState={{
                busy: loading,
                disabled: loading,
              }}
              disabled={loading}
              onPress={onConfirm}
              style={({ pressed }) => [
                styles.confirmButton,
                destructive && styles.destructiveButton,
                pressed && !loading && styles.pressed,
                loading && !writingLabel && styles.disabled,
              ]}
            >
              {loading && writingLabel ? (
                <PencilWriting label={writingLabel} />
              ) : (
                <Text style={styles.confirmText}>
                  {loading ? t("Deleting...") : confirmLabel}
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.overlay,
    padding: spacing.xxl,
  },

  card: {
    width: "100%",
    maxWidth: 420,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    padding: spacing.xxl,
  },

  title: {
    color: colors.text,
    fontSize: typography.titleSmall,
    fontWeight: fontWeights.bold,
  },

  message: {
    marginTop: spacing.sm,
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
    lineHeight: 20,
  },

  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    gap: spacing.sm,
    marginTop: spacing.xxl,
  },

  cancelButton: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.background,
  },

  confirmButton: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    backgroundColor: colors.primary,
  },

  destructiveButton: {
    backgroundColor: colors.danger,
  },

  cancelText: {
    color: colors.text,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.semibold,
  },

  confirmText: {
    color: colors.white,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.semibold,
  },

  pressed: {
    opacity: 0.8,
  },

  disabled: {
    opacity: 0.55,
  },
});
