import { t, getLocale, useLocale } from "@/i18n";
import { useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import DateTimePicker, {
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

import { formatDate } from "@/utils/date";

interface DatePickerProps {
  value: Date;
  onChange: (date: Date) => void;
  minimumDate?: Date;
  disabled?: boolean;
  error?: string;
}

export function DatePicker({
  value,
  onChange,
  minimumDate,
  disabled = false,
  error,
}: DatePickerProps): React.JSX.Element {
  useLocale();
  const [visible, setVisible] = useState(false);
  const [temporaryDate, setTemporaryDate] = useState(value);

  const handleAndroidChange = (date?: Date): void => {
    if (date) {
      onChange(date);
    }
    setVisible(false);
  };

  const handleIOSChange = (date?: Date): void => {
    if (date) {
      setTemporaryDate(date);
    }
  };

  const openPicker = (): void => {
    if (disabled) {
      return;
    }

    setTemporaryDate(value);
    setVisible(true);
  };

  const confirmIOSDate = (): void => {
    onChange(temporaryDate);
    setVisible(false);
  };

  const cancelIOSDate = (): void => {
    setTemporaryDate(value);
    setVisible(false);
  };

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("Select due date")}
        accessibilityState={{
          disabled,
        }}
        disabled={disabled}
        onPress={openPicker}
        style={({ pressed }) => [
          styles.field,
          error && styles.fieldError,
          pressed && !disabled && styles.pressed,
          disabled && styles.disabled,
        ]}
      >
        <View>
          <Text style={styles.caption}>{t("Due date")}</Text>

          <Text style={styles.value}>{formatDate(value.toISOString())}</Text>
        </View>

        <Text style={styles.icon}>📅</Text>
      </Pressable>

      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}

      {visible && Platform.OS === "android" ? (
        <DateTimePicker
          value={value}
          mode="date"
          display="default"
          minimumDate={minimumDate}
          onValueChange={(event, date) => handleAndroidChange(date)}
          onDismiss={() => setVisible(false)}
        />
      ) : null}

      {visible && Platform.OS === "ios" ? (
        <Modal
          transparent
          visible
          animationType="slide"
          onRequestClose={cancelIOSDate}
        >
          <Pressable style={styles.modalBackdrop} onPress={cancelIOSDate}>
            <Pressable
              style={styles.modalContent}
              onPress={(event) => {
                event.stopPropagation();
              }}
            >
              <View style={styles.modalHeader}>
                <Pressable accessibilityRole="button" onPress={cancelIOSDate}>
                  <Text style={styles.modalAction}>{t("Cancel")}</Text>
                </Pressable>

                <Text style={styles.modalTitle}>{t("Due date")}</Text>

                <Pressable accessibilityRole="button" onPress={confirmIOSDate}>
                  <Text style={styles.modalAction}>{t("Done")}</Text>
                </Pressable>
              </View>

              <DateTimePicker
                locale={getLocale()}
                value={temporaryDate}
                mode="date"
                display="inline"
                minimumDate={minimumDate}
                onValueChange={(event, date) => handleIOSChange(date)}
                style={styles.iosPicker}
              />
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },

  field: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
  },

  fieldError: {
    borderColor: colors.danger,
  },

  pressed: {
    opacity: 0.85,
  },

  disabled: {
    opacity: 0.55,
  },

  caption: {
    color: colors.textTertiary,
    fontSize: typography.caption,
    fontWeight: fontWeights.medium,
  },

  value: {
    marginTop: spacing.xs,
    color: colors.text,
    fontSize: typography.body,
    fontWeight: fontWeights.semibold,
  },

  icon: {
    fontSize: typography.bodyLarge,
  },

  error: {
    color: colors.danger,
    fontSize: typography.caption,
    fontWeight: fontWeights.medium,
  },

  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: colors.overlay,
  },

  modalContent: {
    overflow: "hidden",
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    backgroundColor: colors.surface,
    paddingBottom: spacing.xxxl,
  },

  modalHeader: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  modalTitle: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: fontWeights.bold,
  },

  modalAction: {
    color: colors.primary,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.semibold,
  },

  iosPicker: {
    alignSelf: "center",
  },
});
