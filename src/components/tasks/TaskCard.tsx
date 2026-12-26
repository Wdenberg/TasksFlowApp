import { t, useLocale } from "@/i18n";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

import { formatDate } from "@/utils/date";
import { getTaskProgress } from "@/utils/task-progress";

import { PriorityBadge } from "./PriorityBadge";
import { ProgressIndicator } from "./ProgressIndicator";
import { StatusBadge } from "./StatusBadge";

import type { Task } from "@/types/task";

interface TaskCardProps {
  task: Task;
  onPress: (task: Task) => void;
}

export function TaskCard({ task, onPress }: TaskCardProps): React.JSX.Element {
  useLocale();
  const progress = getTaskProgress(task);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${t("Open task")} ${task.title}`}
      onPress={() => {
        onPress(task);
      }}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.topRow}>
        <StatusBadge status={task.status} />

        <PriorityBadge priority={task.priority} />
      </View>

      <Text numberOfLines={2} style={styles.title}>
        {task.title}
      </Text>

      {task.description ? (
        <Text numberOfLines={2} style={styles.description}>
          {task.description}
        </Text>
      ) : null}

      <View style={styles.metaRow}>
        <Text style={styles.dueDate}>{task.dueDate ? `${t("Due")} ${formatDate(task.dueDate)}` : t("No due date")}</Text>

        <Text style={styles.subtasks}>
          {task.subtasks.length}{" "}
          {t(task.subtasks.length === 1 ? "subtask" : "subtasks")}
        </Text>
      </View>

      <ProgressIndicator percentage={progress} compact />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    gap: spacing.md,
    shadowColor: colors.black,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },

  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.995 }],
  },

  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },

  title: {
    color: colors.text,
    fontSize: typography.bodyLarge,
    lineHeight: 24,
    fontWeight: fontWeights.bold,
  },

  description: {
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
    lineHeight: 20,
  },

  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.md,
  },

  dueDate: {
    flex: 1,
    color: colors.textSecondary,
    fontSize: typography.caption,
    fontWeight: fontWeights.medium,
  },

  subtasks: {
    color: colors.textTertiary,
    fontSize: typography.caption,
    fontWeight: fontWeights.medium,
  },
});
