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
import DateTimePicker from "@react-native-community/datetimepicker";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

import { formatDate } from "@/utils/date";

interface DatePickerProps {
  value: Date | null;
  onChange: (date: Date) => void;
  minimumDate?: Date;
  disabled?: boolean;
  error?: string;
}

function localDay(date: Date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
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
  const initialDate = value ?? new Date(new Date().setHours(23, 59, 59, 999));
  const [temporaryDate, setTemporaryDate] = useState(initialDate);

  function selectDay(day: Date) {
    const result = new Date(initialDate);
    result.setFullYear(day.getFullYear(), day.getMonth(), day.getDate());
    onChange(result);
  }

  const handleAndroidChange = (date?: Date): void => {
    if (date) {
      selectDay(date);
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

    setTemporaryDate(initialDate);
    setVisible(true);
  };

  const confirmIOSDate = (): void => {
    selectDay(temporaryDate);
    setVisible(false);
  };

  const cancelIOSDate = (): void => {
    setTemporaryDate(initialDate);
    setVisible(false);
  };

  if (Platform.OS === "web") {
    return (
      <View style={styles.container}>
        <input type="date" aria-label={t("Select due date")} disabled={disabled}
          value={value ? localDay(value) : ""} min={minimumDate && localDay(minimumDate)}
          onChange={event => {
            const day = event.currentTarget.value;
            if (day) selectDay(new Date(day + "T12:00:00"));
          }} style={{ padding: 14, borderRadius: 12, border: "1px solid " + colors.border }} />
        {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      </View>
    );
  }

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

          <Text style={styles.value}>{value ? formatDate(value.toISOString()) : t("No due date")}</Text>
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
          value={initialDate}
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
