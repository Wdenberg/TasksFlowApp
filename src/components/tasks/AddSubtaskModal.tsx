import { t, useLocale } from "@/i18n";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

import { TextInput } from "@/components/ui/TextInput";

import { validateSubtaskTitle } from "@/utils/validation";

interface AddSubtaskModalProps {
  visible: boolean;
  loading?: boolean;
  error?: string | null;
  onClose: () => void;
  onSubmit: (title: string) => Promise<void>;
}

export function AddSubtaskModal({
  visible,
  loading = false,
  error = null,
  onClose,
  onSubmit,
}: AddSubtaskModalProps): React.JSX.Element {
  useLocale();
  const [title, setTitle] = useState("");
  const [titleError, setTitleError] = useState<string | undefined>();

  useEffect(() => {
    if (!visible) {
      setTitle("");
      setTitleError(undefined);
    }
  }, [visible]);

  const handleSubmit = async (): Promise<void> => {
    const validation = validateSubtaskTitle(title);

    if (!validation.isValid) {
      setTitleError(validation.message);
      return;
    }

    setTitleError(undefined);

    await onSubmit(title.trim());
  };

  const handleClose = (): void => {
    if (loading) {
      return;
    }

    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Pressable style={styles.backdropPressable} onPress={handleClose}>
          <Pressable
            style={styles.card}
            onPress={(event) => {
              event.stopPropagation();
            }}
          >
            <View style={styles.handle} />

            <View style={styles.header}>
              <View>
                <Text style={styles.eyebrow}>SUBTASK</Text>

                <Text style={styles.title}>{t("Add a subtask")}</Text>
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("Close")}
                disabled={loading}
                onPress={handleClose}
                style={styles.closeButton}
              >
                <Text style={styles.closeText}>×</Text>
              </Pressable>
            </View>

            {error ? (
              <View accessibilityRole="alert" style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <TextInput
              label={t("Title")}
              value={title}
              onChangeText={(value) => {
                setTitle(value);
                setTitleError(undefined);
              }}
              placeholder={t("What is the next step?")}
              error={titleError}
              editable={!loading}
              autoCapitalize="sentences"
            />

            <Text style={styles.hint}>{t("Use between 3 and 100 characters.")}</Text>

            <Pressable
              accessibilityRole="button"
              accessibilityState={{
                busy: loading,
                disabled: loading,
              }}
              disabled={loading}
              onPress={() => {
                void handleSubmit();
              }}
              style={({ pressed }) => [
                styles.submitButton,
                pressed && !loading && styles.pressed,
                loading && styles.disabled,
              ]}
            >
              {loading ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.submitText}>{t("Add Subtask")}</Text>
              )}
            </Pressable>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: colors.overlay,
  },

  backdropPressable: {
    flex: 1,
    justifyContent: "flex-end",
  },

  card: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    backgroundColor: colors.surface,
    padding: spacing.xxl,
    paddingBottom: spacing.xxxl,
    gap: spacing.md,
  },

  handle: {
    width: 42,
    height: 4,
    alignSelf: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.border,
    marginBottom: spacing.sm,
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: spacing.sm,
  },

  eyebrow: {
    color: colors.primary,
    fontSize: typography.caption,
    fontWeight: fontWeights.bold,
    letterSpacing: 1.2,
  },

  title: {
    marginTop: spacing.xs,
    color: colors.text,
    fontSize: typography.titleSmall,
    fontWeight: fontWeights.bold,
  },

  closeButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.background,
  },

  closeText: {
    marginTop: -2,
    color: colors.textSecondary,
    fontSize: 28,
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

  hint: {
    color: colors.textTertiary,
    fontSize: typography.caption,
    lineHeight: 18,
  },

  submitButton: {
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.accent,
  },

  submitText: {
    color: colors.white,
    fontSize: typography.titleSmall,
    fontWeight: fontWeights.bold,
  },

  pressed: {
    opacity: 0.82,
  },

  disabled: {
    opacity: 0.6,
  },
});
