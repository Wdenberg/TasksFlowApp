import { useEffect, useMemo } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { getInitials } from "@/utils/format";
import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";

import { TaskCard } from "@/components/tasks/TaskCard";
import { getTaskProgress } from "@/utils/task-progress";

import { TaskPeriodFilters } from "@/components/dashboard/TaskPeriodFilters";
import { TaskStatsCard } from "@/components/dashboard/TaskStatsCard";

import { ProgressIndicator } from "@/components/tasks/ProgressIndicator";

import {
  selectTaskStats,
  selectVisibleTasks,
  useTaskStore,
} from "@/stores/task.store";

import { useUserStore } from "@/stores/user.store";

import type { Task } from "@/types/task";

const getGreeting = (): string => {
  const hour = new Date().getHours();

  if (hour < 12) {
    return "Good morning";
  }

  if (hour < 18) {
    return "Good afternoon";
  }

  return "Good evening";
};

const formatToday = (): string => {
  const date = new Date();

  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
};

const getOverallProgress = (tasks: Task[]): number => {
  if (tasks.length === 0) {
    return 0;
  }

  const totalProgress = tasks.reduce(
    (sum, task) => sum + getTaskProgress(task),
    0,
  );

  return Math.round(totalProgress / tasks.length);
};

export default function HomeScreen(): React.JSX.Element {
  const tasks = useTaskStore((state) => state.allTasks);

  const visibleTasks = useTaskStore(selectVisibleTasks);

  const periodFilter = useTaskStore((state) => state.periodFilter);

  const setPeriodFilter = useTaskStore((state) => state.setPeriodFilter);

  const loadTasks = useTaskStore((state) => state.loadTasks);

  const isLoading = useTaskStore((state) => state.isLoading);

  const error = useTaskStore((state) => state.error);

  const stats = useTaskStore(selectTaskStats);

  const profile = useUserStore((state) => state.profile);

  const loadProfile = useUserStore((state) => state.loadProfile);

  const isProfileLoading = useUserStore((state) => state.isLoading);

  useEffect(() => {
    if (!profile) {
      void loadProfile();
    }
  }, [loadProfile, profile]);

  useEffect(() => {
    if (tasks.length === 0) {
      void loadTasks();
    }
  }, [loadTasks, tasks.length]);

  const overallProgress = useMemo(() => getOverallProgress(tasks), [tasks]);

  const currentFilterLabel = useMemo(() => {
    switch (periodFilter) {
      case "RECENTLY":
        return "Recently";

      case "TODAY":
        return "Today";

      case "UPCOMING":
        return "Upcoming";

      case "LATER":
        return "Later";

      case "ALL":
      default:
        return "Tasks";
    }
  }, [periodFilter]);

  const handleRefresh = async (): Promise<void> => {
    await Promise.all([loadTasks(), loadProfile()]);
  };

  const handleTaskPress = (task: Task): void => {
    router.push({
      pathname: "/tasks/[id]",
      params: {
        id: task.id,
      },
    });
  };

  const handleCreateTask = (): void => {
    router.push("/tasks/create");
  };

  const header = (
    <View style={styles.headerContainer}>
      <View style={styles.topHeader}>
        <View style={styles.greetingContainer}>
          <Text style={styles.greeting}>{getGreeting()}</Text>

          <Text numberOfLines={1} style={styles.name}>
            {profile?.name ?? "there"}
          </Text>

          <Text style={styles.date}>{formatToday()}</Text>
        </View>

        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {profile?.name ? getInitials(profile.name) : "?"}
          </Text>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>My Tasks</Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Create a new task"
          onPress={handleCreateTask}
          style={({ pressed }) => [
            styles.addButton,
            pressed && styles.addButtonPressed,
          ]}
        >
          <Text style={styles.addButtonText}>+</Text>
        </Pressable>
      </View>

      <TaskPeriodFilters selected={periodFilter} onChange={setPeriodFilter} />

      <View style={styles.statsRow}>
        <TaskStatsCard value={stats.total} label="Tasks" accent="primary" />

        <TaskStatsCard
          value={stats.inProgress}
          label="In Progress"
          accent="accent"
        />

        <TaskStatsCard
          value={stats.completed}
          label="Completed"
          accent="success"
        />
      </View>

      <View style={styles.productivityCard}>
        <View style={styles.productivityHeader}>
          <View style={styles.productivityText}>
            <Text style={styles.productivityEyebrow}>PRODUCTIVITY</Text>

            <Text style={styles.productivityTitle}>Have a productive day</Text>

            <Text style={styles.productivityDescription}>
              Keep moving forward, one task at a time.
            </Text>
          </View>

          <View style={styles.progressCircle}>
            <Text style={styles.progressValue}>{overallProgress}%</Text>
          </View>
        </View>

        <ProgressIndicator percentage={overallProgress} />
      </View>

      <View style={styles.tasksHeader}>
        <View>
          <Text style={styles.tasksTitle}>{currentFilterLabel}</Text>

          <Text style={styles.tasksSubtitle}>
            {visibleTasks.length} {visibleTasks.length === 1 ? "task" : "tasks"}
          </Text>
        </View>
      </View>
    </View>
  );

  if (isLoading && tasks.length === 0 && !isProfileLoading) {
    return (
      <View style={styles.screen}>
        <View style={styles.loadingContent}>
          <LoadingState />
        </View>
      </View>
    );
  }

  if (error && tasks.length === 0) {
    return (
      <View style={styles.screen}>
        <ErrorState
          message={error}
          onRetry={() => {
            void loadTasks();
          }}
        />
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={visibleTasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TaskCard task={item} onPress={handleTaskPress} />
        )}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <EmptyState
            title="No tasks yet"
            description="Create your first task and start organizing your day."
            actionLabel="Create your first task"
            onAction={handleCreateTask}
          />
        }
        contentContainerStyle={[
          styles.listContent,
          visibleTasks.length === 0 && styles.emptyListContent,
        ]}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => {
              void handleRefresh();
            }}
            tintColor={colors.primary}
          />
        }
        //removeClippedSubviews
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    marginTop: spacing.xxxl,
    backgroundColor: colors.background,
  },

  loadingContent: {
    flex: 1,
    justifyContent: "center",
  },

  listContent: {
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xxxl,
  },

  emptyListContent: {
    flexGrow: 1,
  },

  headerContainer: {
    gap: spacing.lg,
    marginBottom: spacing.lg,
  },

  topHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.lg,
  },

  greetingContainer: {
    flex: 1,
  },

  greeting: {
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.medium,
  },

  name: {
    marginTop: 2,
    color: colors.text,
    fontSize: typography.titleLarge,
    fontWeight: fontWeights.bold,
  },

  date: {
    marginTop: spacing.xs,
    color: colors.textTertiary,
    fontSize: typography.caption,
    fontWeight: fontWeights.medium,
  },

  avatar: {
    width: 48,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },

  avatarText: {
    color: colors.primary,
    fontSize: typography.body,
    fontWeight: fontWeights.bold,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  sectionTitle: {
    color: colors.text,
    fontSize: typography.titleSmall,
    fontWeight: fontWeights.bold,
  },

  addButton: {
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.text,
  },

  addButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },

  addButtonText: {
    marginTop: -2,
    color: colors.white,
    fontSize: typography.title,
    fontWeight: fontWeights.regular,
  },

  statsRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },

  productivityCard: {
    borderRadius: radius.xl,
    backgroundColor: colors.text,
    padding: spacing.xl,
    gap: spacing.lg,
  },

  productivityHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.lg,
  },

  productivityText: {
    flex: 1,
  },

  productivityEyebrow: {
    color: colors.primary,
    fontSize: typography.caption,
    fontWeight: fontWeights.bold,
    letterSpacing: 1,
  },

  productivityTitle: {
    marginTop: spacing.sm,
    color: colors.white,
    fontSize: typography.titleSmall,
    fontWeight: fontWeights.bold,
  },

  productivityDescription: {
    marginTop: spacing.xs,
    color: "#D1D5DB",
    fontSize: typography.caption,
    lineHeight: 18,
  },

  progressCircle: {
    width: 68,
    height: 68,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },

  progressValue: {
    color: colors.text,
    fontSize: typography.bodyLarge,
    fontWeight: fontWeights.bold,
  },

  tasksHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },

  tasksTitle: {
    color: colors.text,
    fontSize: typography.bodyLarge,
    fontWeight: fontWeights.bold,
  },

  tasksSubtitle: {
    marginTop: spacing.xs,
    color: colors.textSecondary,
    fontSize: typography.caption,
    fontWeight: fontWeights.medium,
  },

  separator: {
    height: spacing.md,
  },
});
