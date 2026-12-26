import { t, getLocale, useLocale } from "@/i18n";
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
    return t("Good morning");
  }

  if (hour < 18) {
    return t("Good afternoon");
  }

  return t("Good evening");
};

const formatToday = (): string => {
  const date = new Date();

  return new Intl.DateTimeFormat(getLocale(), {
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
  const locale = useLocale();
  const tasks = useTaskStore((state) => state.allTasks);

  const visibleTasks = useTaskStore(selectVisibleTasks);

  const periodFilter = useTaskStore((state) => state.periodFilter);

  const setPeriodFilter = useTaskStore((state) => state.setPeriodFilter);

  const loadTasks = useTaskStore((state) => state.loadTasks);

  const hasLoadedTasks = useTaskStore((state) => state.hasLoadedTasks);
  const isLoading = useTaskStore((state) => state.isLoading);

  const error = useTaskStore((state) => state.error);

  const stats = useTaskStore(selectTaskStats);

  const profile = useUserStore((state) => state.profile);

  const profileLoading = useUserStore((state) => state.isLoading);
  const loadProfile = useUserStore((state) => state.loadProfile);

  useEffect(() => {
    if (!profile) {
      void loadProfile();
    }
  }, [loadProfile, profile]);

  useEffect(() => {
    if (!hasLoadedTasks && !useTaskStore.getState().isLoading) {
      void loadTasks();
    }
  }, [loadTasks, hasLoadedTasks]);

  const overallProgress = useMemo(() => getOverallProgress(tasks), [tasks]);

  const currentFilterLabel = useMemo(() => {
    switch (periodFilter) {
      case "RECENTLY":
        return t("Recently");

      case "TODAY":
        return t("Today");

      case "UPCOMING":
        return t("Upcoming");

      case "LATER":
        return t("Later");

      case "ALL":
      default:
        return t("Tasks");
    }
  }, [periodFilter, locale]);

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
            {profile?.name ?? "TaskFlow"}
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
        <Text style={styles.sectionTitle}>{t("My Tasks")}</Text>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("Create a new task")}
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
        <TaskStatsCard value={stats.total} label={t("Tasks")} accent="primary" />

        <TaskStatsCard
          value={stats.inProgress}
          label={t("In Progress")}
          accent="accent"
        />

        <TaskStatsCard
          value={stats.completed}
          label={t("Completed")}
          accent="success"
        />
      </View>

      <View style={styles.productivityCard}>
        <View style={styles.productivityHeader}>
          <View style={styles.productivityText}>
            <Text style={styles.productivityEyebrow}>PRODUCTIVITY</Text>

            <Text style={styles.productivityTitle}>{t("Have a productive day")}</Text>

            <Text style={styles.productivityDescription}>
              {t("Keep moving forward, one task at a time.")}
            </Text>
          </View>

          <View style={styles.progressCircle}>
            <Text style={styles.progressValue}>{overallProgress}%</Text>
          </View>
        </View>

        <ProgressIndicator percentage={overallProgress} onDark />
      </View>

      <View style={styles.tasksHeader}>
        <View>
          <Text style={styles.tasksTitle}>{currentFilterLabel}</Text>

          <Text style={styles.tasksSubtitle}>
            {visibleTasks.length} {t(visibleTasks.length === 1 ? "task" : "tasks")}
          </Text>
        </View>
      </View>
    </View>
  );

  if ((!hasLoadedTasks && (isLoading || !error)) || (!profile && profileLoading && !error)) {
    return <LoadingState screen="home" />;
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
            title={t("No tasks yet")}
            description={t("Create your first task and start organizing your day.")}
            actionLabel={t("Create your first task")}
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
    backgroundColor: colors.accent,
  },

  addButtonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.96 }],
  },

  addButtonText: {
    marginTop: -2,
    color: colors.white,
    fontSize: typography.title,
    fontWeight: fontWeights.bold,
  },

  statsRow: {
    flexDirection: "row",
    gap: spacing.sm,
  },

  productivityCard: {
    borderRadius: radius.xl,
    backgroundColor: colors.primary,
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
    color: colors.onSlateMuted,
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
    color: colors.onSlate,
    fontSize: typography.caption,
    lineHeight: 18,
  },

  progressCircle: {
    width: 68,
    height: 68,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.pill,
    borderWidth: 3,
    borderColor: colors.accent,
    backgroundColor: colors.onSlate,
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
