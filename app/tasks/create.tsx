import { localDueDate } from "@/utils/date";
import { t, useLocale } from "@/i18n";
import { useState } from "react";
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
import { DatePicker } from "@/components/ui/DatePicker";

import { PrioritySelector } from "@/components/tasks/PrioritySelector";

import { useTaskStore } from "@/stores/task.store";

import type { TaskPriority } from "@/types/task";

import { useFeedbackStore } from "@/stores/feedback.store";

import {
  validateDueDate,
  validateTaskDescription,
  validateTaskTitle,
} from "@/utils/validation";

export default function CreateTaskScreen(): React.JSX.Element {
  useLocale();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [priority, setPriority] = useState<TaskPriority>("MEDIUM");

  const [dueDate, setDueDate] = useState<Date>(getDefaultDueDate());

  const [titleError, setTitleError] = useState<string | undefined>();

  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [descriptionError, setDescriptionError] = useState<
    string | undefined
  >();

  const showFeedback = useFeedbackStore((state) => state.show);

  const [dueDateError, setDueDateError] = useState<string | undefined>();

  const createTask = useTaskStore((state) => state.createTask);

  const isMutating = useTaskStore((state) => state.isMutating);

  const error = useTaskStore((state) => state.error);

  const clearError = useTaskStore((state) => state.clearError);

  const handleCreateTask = async (): Promise<void> => {
    setTitleError(undefined);
    setDescriptionError(undefined);
    setDueDateError(undefined);
    clearError();

    const titleValidation = validateTaskTitle(title);

    const descriptionValidation = validateTaskDescription(description);

    const dueDateValue = localDueDate(dueDate);

    const dueDateValidation = validateDueDate(dueDateValue);

    let hasValidationError = false;

    if (!titleValidation.isValid) {
      setTitleError(titleValidation.message);
      hasValidationError = true;
    }

    if (!descriptionValidation.isValid) {
      setDescriptionError(descriptionValidation.message);
      hasValidationError = true;
    }

    if (!dueDateValidation.isValid) {
      setDueDateError(dueDateValidation.message);
      hasValidationError = true;
    }

    if (hasValidationError) {
      return;
    }

    const success = await createTask({
      title: title.trim(),
      description: description.trim(),
      priority,
      dueDate: dueDateValue,
    });

    if (success) {
      showFeedback(t("Task created successfully."));
      router.back();
    }
  };

  const handleCanceldTask = async (): Promise<void> => {
    router.push("/(tabs)");
  };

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
            <Text style={styles.eyebrow}>{t("NEW TASK")}</Text>

            <Text style={styles.title}>{t("Create a task")}</Text>

            <Text style={styles.subtitle}>
              {t("Define what needs to be done and when.")}
            </Text>
          </View>

          <Text
            accessibilityRole="button"
            onPress={() => {
              router.push("/tasks");
            }}
            style={styles.close}
          >
            ×
          </Text>
        </View>

        {error ? (
          <View accessibilityRole="alert" style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.form}>
          <TextInput
            label={t("Task title")}
            value={title}
            onChangeText={setTitle}
            placeholder={t("What needs to be done?")}
            error={titleError}
            editable={!isMutating}
            autoCapitalize="sentences"
          />

          <View style={styles.field}>
            <Text style={styles.label}>{t("Description")}</Text>
            <Text
              style={[
                styles.characterCount,
                description.length > 500 && styles.characterCountError,
              ]}
            >
              {description.length}/500
            </Text>
          </View>

          <TextInput
            label=""
            value={description}
            onChangeText={setDescription}
            placeholder={t("Add some context...")}
            error={descriptionError}
            editable={!isMutating}
            autoCapitalize="sentences"
            multiline
            numberOfLines={5}
          />

          <View style={styles.section}>
            <Text style={styles.label}>{t("Priority")}</Text>

            <PrioritySelector
              value={priority}
              onChange={setPriority}
              disabled={isMutating}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>{t("Due date")}</Text>

            <DatePicker
              value={dueDate}
              onChange={setDueDate}
              minimumDate={new Date()}
              disabled={isMutating}
              error={dueDateError}
            />
          </View>

          <View style={styles.summary}>
            <Text style={styles.summaryTitle}>{t("Ready to create?")}</Text>

            <Text style={styles.summaryText}>
              {t("This task will be saved to your TaskFlow workspace.")}
            </Text>
          </View>

          <PrimaryButton
            label={t("Create Task")}
            writingLabel={t("Creating...")}
            onPress={() => {
              void handleCreateTask();
            }}
            loading={isMutating}
            disabled={isMutating}
          />
          <PrimaryButton
            label={t("Cancel")}
            onPress={() => {
              void handleCanceldTask();
            }}
            disabled={isMutating}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const getDefaultDueDate = (): Date => {
  const date = new Date();

  date.setHours(23, 59, 0, 0);

  return date;
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    marginTop: spacing.xxxl,
    backgroundColor: colors.background,
  },

  content: {
    flexGrow: 1,
    padding: spacing.xxl,
    paddingBottom: spacing.huge,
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
    maxWidth: 300,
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
    fontWeight: fontWeights.regular,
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

  form: {
    gap: spacing.xl,
  },

  field: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: -spacing.md,
  },

  label: {
    color: colors.text,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.semibold,
  },

  characterCount: {
    color: colors.textTertiary,
    fontSize: typography.caption,
  },

  characterCountError: {
    color: colors.danger,
  },

  section: {
    gap: spacing.sm,
  },

  summary: {
    borderRadius: radius.xl,
    backgroundColor: colors.primarySoft,
    padding: spacing.lg,
  },

  summaryTitle: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: fontWeights.bold,
  },

  summaryText: {
    marginTop: spacing.xs,
    color: colors.textSecondary,
    fontSize: typography.caption,
    lineHeight: 18,
  },
});
