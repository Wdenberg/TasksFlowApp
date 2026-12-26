import { LoadingState } from "@/components/ui/LoadingState";
import { t, useLocale } from "@/i18n";
import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { TextInput } from "@/components/ui/TextInput";
import { DatePicker } from "@/components/ui/DatePicker";

import { PrioritySelector } from "@/components/tasks/PrioritySelector";
import { StatusSelector } from "@/components/tasks/StatusSelector";

import { useTaskStore } from "@/stores/task.store";

import type { TaskPriority, TaskStatus } from "@/types/task";

import {
  validateDueDate,
  validateTaskDescription,
  validateTaskTitle,
} from "@/utils/validation";

export default function EditTaskScreen(): React.JSX.Element {
  useLocale();
  const { id } = useLocalSearchParams<{
    id: string;
  }>();

  const task = useTaskStore((state) =>
    state.selectedTask?.id === id ? state.selectedTask : null,
  );

  const loadTask = useTaskStore((state) => state.loadTask);

  const updateTask = useTaskStore((state) => state.updateTask);

  const isLoading = useTaskStore((state) => state.isLoading);

  const isMutating = useTaskStore((state) => state.isMutating);

  const error = useTaskStore((state) => state.error);

  const clearError = useTaskStore((state) => state.clearError);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [priority, setPriority] = useState<TaskPriority>("MEDIUM");

  const [status, setStatus] = useState<TaskStatus>("PENDING");

  const [dueDate, setDueDate] = useState<Date | null>(null);

  const [initialized, setInitialized] = useState(false);

  const [titleError, setTitleError] = useState<string | undefined>();

  const [descriptionError, setDescriptionError] = useState<
    string | undefined
  >();

  const [dueDateError, setDueDateError] = useState<string | undefined>();

  useEffect(() => {
    if (!id) {
      return;
    }

    if (task?.id !== id) {
      void loadTask(id);
    }
  }, [id, loadTask, task?.id]);

  useEffect(() => {
    if (!task || task.id !== id || initialized) {
      return;
    }

    setTitle(task.title);
    setDescription(task.description ?? "");
    setPriority(task.priority);
    setStatus(task.status);
    setDueDate(task.dueDate ? new Date(task.dueDate) : null);

    setInitialized(true);
  }, [id, initialized, task]);

  const handleUpdate = async (): Promise<void> => {
    if (!task) {
      return;
    }

    setTitleError(undefined);
    setDescriptionError(undefined);
    setDueDateError(undefined);
    clearError();

    const titleValidation = validateTaskTitle(title);

    const descriptionValidation = validateTaskDescription(description);

    // PUT preserves an omitted deadline, including expired and sub-millisecond instants.
    const dateChanged = dueDate?.getTime() !== (task.dueDate ? Date.parse(task.dueDate) : undefined);
    const dueDateValidation = validateDueDate(dateChanged ? dueDate : null);

    let hasError = false;

    if (!titleValidation.isValid) {
      setTitleError(titleValidation.message);
      hasError = true;
    }

    if (!descriptionValidation.isValid) {
      setDescriptionError(descriptionValidation.message);
      hasError = true;
    }

    if (!dueDateValidation.isValid) {
      setDueDateError(dueDateValidation.message);
      hasError = true;
    }

    if (hasError) {
      return;
    }

    const success = await updateTask(task.id, {
      title: title.trim(),
      description: description.trim(),
      status,
      priority,
      ...(dateChanged && dueDate && { dueDate: dueDate.toISOString() }),
    });

    if (success) {
      router.back();
    }
  };

  if (id && !initialized && (task || isLoading || !error)) {
    return <LoadingState screen="taskForm" />;
  }

  if (!task) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error ?? t("Task not found.")}</Text>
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
            <Text style={styles.eyebrow}>{t("EDIT TASK")}</Text>

            <Text style={styles.title}>{t("Update your task")}</Text>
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
            label={t("Task title")}
            value={title}
            onChangeText={setTitle}
            placeholder={t("What needs to be done?")}
            error={titleError}
            editable={!isMutating}
          />

          <View style={styles.descriptionHeader}>
            <Text style={styles.label}>{t("Description")}</Text>

            <Text style={styles.characterCount}>{description.length}/500</Text>
          </View>

          <TextInput
            label={t("Description")}
            value={description}
            onChangeText={setDescription}
            placeholder={t("Add some context...")}
            error={descriptionError}
            editable={!isMutating}
            multiline
            numberOfLines={5}
          />

          <View style={styles.section}>
            <Text style={styles.label}>{t("Status")}</Text>

            <StatusSelector
              value={status}
              onChange={setStatus}
              disabled={isMutating}
            />
          </View>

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
              minimumDate={new Date()}
              onChange={setDueDate}
              disabled={isMutating}
              error={dueDateError}
            />
          </View>

          <PrimaryButton
            label={t("Save Changes")}
            onPress={() => {
              void handleUpdate();
            }}
            loading={isMutating}
            disabled={isMutating}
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

  descriptionHeader: {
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

  section: {
    gap: spacing.sm,
  },
});
