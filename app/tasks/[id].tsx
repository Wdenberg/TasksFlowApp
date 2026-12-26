import { t, useLocale } from "@/i18n";
import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Pressable,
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
import { SecondaryButton } from "@/components/ui/SecondaryButton";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";

import { PriorityBadge } from "@/components/tasks/PriorityBadge";
import { ProgressIndicator } from "@/components/tasks/ProgressIndicator";
import { StatusBadge } from "@/components/tasks/StatusBadge";

import { useTaskStore } from "@/stores/task.store";

import { AddSubtaskModal } from "@/components/tasks/AddSubtaskModal";
import { SubtaskItem } from "@/components/tasks/SubtaskItem";
import type { Subtask, Task } from "@/types/task";

import { formatDateTime } from "@/utils/date";
import { getTaskProgress, getProgressDescription } from "@/utils/task-progress";

export default function TaskDetailsScreen(): React.JSX.Element {
  useLocale();
  const { id } = useLocalSearchParams<{
    id: string;
  }>();

  const task = useTaskStore((state) =>
    state.selectedTask?.id === id ? state.selectedTask : null,
  );

  const loadTask = useTaskStore((state) => state.loadTask);

  const completeTask = useTaskStore((state) => state.completeTask);

  const deleteTask = useTaskStore((state) => state.deleteTask);

  const isLoading = useTaskStore((state) => state.isLoading);

  const isMutating = useTaskStore((state) => state.isMutating);

  const error = useTaskStore((state) => state.error);

  const clearError = useTaskStore((state) => state.clearError);

  const [completing, setCompleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showAddSubtaskModal, setShowAddSubtaskModal] = useState(false);
  const [subtaskToDelete, setSubtaskToDelete] = useState<Subtask | null>(null);

  //Subtasks
  const deleteSubtask = useTaskStore((state) => state.deleteSubtask);
  const createSubtask = useTaskStore((state) => state.createSubtask);
  const toggleSubtask = useTaskStore((state) => state.toggleSubtask);

  useEffect(() => {
    if (!id) {
      return;
    }

    clearError();

    void loadTask(id);
  }, [clearError, id, loadTask]);

  const progress = useMemo(() => {
    if (!task) {
      return 0;
    }

    return getTaskProgress(task);
  }, [task]);

  // SubTask

  const handleCreateSubtask = async (title: string): Promise<void> => {
    if (!task) {
      return;
    }

    const success = await createSubtask(task.id, {
      title,
    });

    if (success) {
      setShowAddSubtaskModal(false);
    }
  };

  const handleToggleSubtask = async (subtask: Subtask): Promise<void> => {
    if (!task || isMutating) {
      return;
    }

    await toggleSubtask(task.id, subtask.id);
  };

  const handleDeleteSubtask = async (): Promise<void> => {
    if (!task || !subtaskToDelete || isMutating) {
      return;
    }

    const success = await deleteSubtask(task.id, subtaskToDelete.id);

    if (success) {
      setSubtaskToDelete(null);
    }
  };
  //SubTask

  const handleComplete = async (): Promise<void> => {
    if (!task || isMutating) {
      return;
    }

    setCompleting(true);
    try {
      await completeTask(task.id);
    } finally {
      setCompleting(false);
    }
  };

  const handleDelete = async (): Promise<void> => {
    if (!task || isMutating) {
      return;
    }

    const success = await deleteTask(task.id);

    if (success) {
      setShowDeleteDialog(false);
      router.back();
    }
  };

  const handleEdit = (): void => {
    if (!task) {
      return;
    }

    router.push({
      pathname: "/tasks/edit/[id]",
      params: {
        id: task.id,
      },
    });
  };

  if (!id) {
    return (
      <View style={styles.screen}>
        <ErrorState
          message={t("The task could not be identified.")}
          onRetry={() => {
            router.back();
          }}
        />
      </View>
    );
  }

  if (!task && (isLoading || !error)) {
    return <LoadingState screen="detail" />;
  }

  if (error && !task) {
    return (
      <View style={styles.screen}>
        <ErrorState
          message={error}
          onRetry={() => {
            void loadTask(id);
          }}
        />
      </View>
    );
  }

  if (!task) {
    return (
      <View style={styles.screen}>
        <ErrorState
          message={t("Task not found.")}
          onRetry={() => {
            router.back();
          }}
        />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("Go back")}
            onPress={() => {
              router.back();
            }}
            style={styles.backButton}
          >
            <Text style={styles.backIcon}>‹</Text>
          </Pressable>

          <View style={styles.headerActions}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("Edit task")}
              disabled={isMutating}
              onPress={handleEdit}
              style={styles.headerAction}
            >
              <Text style={styles.headerActionText}>{t("Edit")}</Text>
            </Pressable>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("Delete task")}
              disabled={isMutating}
              onPress={() => {
                setShowDeleteDialog(true);
              }}
              style={styles.deleteAction}
            >
              <Text style={styles.deleteActionText}>{t("Delete")}</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.badges}>
          <StatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
        </View>

        <Text style={styles.title}>{task.title}</Text>

        {task.description ? (
          <Text style={styles.description}>{task.description}</Text>
        ) : (
          <Text style={styles.emptyDescription}>{t("No description added.")}</Text>
        )}

        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <View>
              <Text style={styles.progressTitle}>{t("Task progress")}</Text>

              <Text style={styles.progressSubtitle}>
                {getProgressDescription(task)}
              </Text>
            </View>

            <Text style={styles.progressPercentage}>{progress}%</Text>
          </View>

          <ProgressIndicator percentage={progress} />
        </View>

        <View style={styles.infoCard}>
          <InfoRow label={t("Due date")} value={task.dueDate ? formatDateTime(task.dueDate) : t("No due date")} />

          <InfoRow label={t("Created")} value={formatDateTime(task.createdAt)} />

          <InfoRow
            label={t("Last updated")}
            value={task.updatedAt ? formatDateTime(task.updatedAt) : "—"}
          />
        </View>

        <View style={styles.subtasksSection}>
          <View style={styles.sectionHeader}>
            <View>
              <Text style={styles.sectionTitle}>{t("Subtasks")}</Text>

              <Text style={styles.sectionSubtitle}>
                {task.subtasks.filter((subtask) => subtask.completed).length} {t("of")}{" "}
                {task.subtasks.length} {t(task.subtasks.length === 1 ? "completed (one)" : "completed")}
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("Add subtask")}
              disabled={isMutating}
              onPress={() => {
                setShowAddSubtaskModal(true);
              }}
              style={({ pressed }) => [
                styles.addSubtaskButton,
                pressed && !isMutating && styles.pressed,
                isMutating && styles.disabled,
              ]}
            >
              <Text style={styles.addSubtask}>{t("+ Add")}</Text>
            </Pressable>
          </View>

          {task.subtasks.length === 0 ? (
            <View style={styles.noSubtasks}>
              <Text style={styles.noSubtasksTitle}>{t("No subtasks yet")}</Text>

              <Text style={styles.noSubtasksDescription}>
                {t("Break this task into smaller actions.")}
              </Text>

              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setShowAddSubtaskModal(true);
                }}
                style={styles.firstSubtaskButton}
              >
                <Text style={styles.firstSubtaskText}>{t("Add first subtask")}</Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.subtaskList}>
              {task.subtasks.map((subtask) => (
                <SubtaskItem
                  key={subtask.id}
                  subtask={subtask}
                  disabled={isMutating}
                  onToggle={(selectedSubtask) => {
                    void handleToggleSubtask(selectedSubtask);
                  }}
                  onDelete={(selectedSubtask) => {
                    setSubtaskToDelete(selectedSubtask);
                  }}
                />
              ))}
            </View>
          )}
          <AddSubtaskModal
            visible={showAddSubtaskModal}
            loading={isMutating}
            error={error}
            onClose={() => {
              if (!isMutating) {
                setShowAddSubtaskModal(false);
              }
            }}
            onSubmit={handleCreateSubtask}
          />

          <ConfirmDialog
            visible={subtaskToDelete !== null}
            title={t("Delete subtask?")}
            message={t("This subtask will be permanently removed.")}
            confirmLabel={t("Delete")}
            cancelLabel={t("Keep")}
            destructive
            loading={isMutating}
            onCancel={() => {
              if (!isMutating) {
                setSubtaskToDelete(null);
              }
            }}
            onConfirm={() => {
              void handleDeleteSubtask();
            }}
          />
        </View>

        <View style={styles.actions}>
          {task.status !== "COMPLETED" ? (
            <PrimaryButton
              label={t("Complete Task")}
              onPress={() => {
                void handleComplete();
              }}
              loading={completing}
              writingLabel={t("Completing...")}
              disabled={isMutating}
            />
          ) : (
            <View style={styles.completedBanner}>
              <Text style={styles.completedBannerIcon}>✓</Text>

              <Text style={styles.completedBannerText}>
                {t("This task is completed")}
              </Text>
            </View>
          )}

          <SecondaryButton
            label={t("Delete Task")}
            onPress={() => {
              setShowDeleteDialog(true);
            }}
            loading={false}
            disabled={isMutating}
            destructive
          />
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={showDeleteDialog}
        title={t("Delete task?")}
        message={t("This action cannot be undone. The task and its subtasks will be removed.")}
        confirmLabel={t("Delete")}
        cancelLabel={t("Keep task")}
        writingLabel={t("Deleting...")}
        destructive
        loading={isMutating}
        onCancel={() => {
          if (!isMutating) {
            setShowDeleteDialog(false);
          }
        }}
        onConfirm={() => {
          void handleDelete();
        }}
      />
    </View>
  );
}

interface InfoRowProps {
  label: string;
  value: string;
}

function InfoRow({ label, value }: InfoRowProps): React.JSX.Element {
  useLocale();
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>

      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },

  content: {
    padding: spacing.xxl,
    paddingBottom: spacing.giant,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.lg,
    marginBottom: spacing.xxl,
  },

  backButton: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },

  backIcon: {
    marginTop: -4,
    color: colors.text,
    fontSize: 36,
    fontWeight: fontWeights.regular,
  },

  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },

  headerAction: {
    minHeight: 42,
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.lg,
  },

  headerActionText: {
    color: colors.primary,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.semibold,
  },

  deleteAction: {
    minHeight: 42,
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.dangerSoft,
    paddingHorizontal: spacing.lg,
  },

  deleteActionText: {
    color: colors.danger,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.semibold,
  },

  badges: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: spacing.sm,
  },

  title: {
    marginTop: spacing.lg,
    color: colors.text,
    fontSize: 30,
    lineHeight: 38,
    fontWeight: fontWeights.bold,
  },

  description: {
    marginTop: spacing.md,
    color: colors.textSecondary,
    fontSize: typography.body,
    lineHeight: 25,
  },

  emptyDescription: {
    marginTop: spacing.md,
    color: colors.textTertiary,
    fontSize: typography.body,
    fontStyle: "italic",
  },

  progressCard: {
    marginTop: spacing.xxl,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    padding: spacing.xl,
  },

  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.lg,
    marginBottom: spacing.lg,
  },

  progressTitle: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: fontWeights.bold,
  },

  progressSubtitle: {
    marginTop: spacing.xs,
    color: colors.textSecondary,
    fontSize: typography.caption,
  },

  progressPercentage: {
    color: colors.primary,
    fontSize: typography.titleSmall,
    fontWeight: fontWeights.bold,
  },

  infoCard: {
    marginTop: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    padding: spacing.xl,
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.lg,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },

  infoLabel: {
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
  },

  infoValue: {
    flex: 1,
    color: colors.text,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.semibold,
    textAlign: "right",
  },

  subtasksSection: {
    marginTop: spacing.xxl,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.lg,
  },

  sectionTitle: {
    color: colors.text,
    fontSize: typography.titleSmall,
    fontWeight: fontWeights.bold,
  },

  sectionSubtitle: {
    marginTop: spacing.xs,
    color: colors.textSecondary,
    fontSize: typography.caption,
  },

  addSubtask: {
    color: colors.primary,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.semibold,
  },

  pressed: {
    opacity: 0.9,
  },

  disabled: {
    opacity: 0.5,
  },

  noSubtasks: {
    marginTop: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    padding: spacing.xl,
  },

  noSubtasksTitle: {
    color: colors.text,
    fontSize: typography.body,
    fontWeight: fontWeights.semibold,
  },

  noSubtasksDescription: {
    marginTop: spacing.xs,
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
    lineHeight: 20,
  },

  subtaskList: {
    marginTop: spacing.md,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
  },

  subtaskItem: {
    minHeight: 58,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },

  subtaskCheckbox: {
    width: 24,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.sm,
  },

  subtaskCheckboxCompleted: {
    borderColor: colors.success,
    backgroundColor: colors.success,
  },

  checkmark: {
    color: colors.white,
    fontSize: typography.caption,
    fontWeight: fontWeights.bold,
  },

  subtaskTitle: {
    flex: 1,
    color: colors.text,
    fontSize: typography.bodySmall,
  },

  completedSubtaskTitle: {
    color: colors.textTertiary,
    textDecorationLine: "line-through",
  },

  actions: {
    marginTop: spacing.xxxl,
    gap: spacing.md,
  },

  completedBanner: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    borderRadius: radius.lg,
    backgroundColor: colors.successSoft,
  },

  completedBannerIcon: {
    color: colors.success,
    fontSize: typography.body,
    fontWeight: fontWeights.bold,
  },

  completedBannerText: {
    color: colors.success,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.semibold,
  },
  addSubtaskButton: {
    minHeight: 40,
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.md,
  },

  firstSubtaskButton: {
    marginTop: spacing.md,
    alignSelf: "flex-start",
    minHeight: 40,
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: spacing.md,
  },

  firstSubtaskText: {
    color: colors.primary,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.semibold,
  },
});
