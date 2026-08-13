import { useEffect, useMemo } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

import { colors } from "@/constants/colors";
import { spacing } from "@/constants/spacing";
import { fontWeights, typography } from "@/constants/typography";

import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingState } from "@/components/ui/LoadingState";

import { TaskCard } from "@/components/tasks/TaskCard";
import { TaskServerFilters } from "@/components/tasks/TaskServerFilters";
import { TaskPeriodFilters } from "@/components/dashboard/TaskPeriodFilters";

import { selectVisibleTasks, useTaskStore } from "@/stores/task.store";

import type { Task, TaskPriority, TaskStatus } from "@/types/task";

import { TaskCardSkeleton } from "@/components/tasks/TaskCardSkeleton";

export default function TasksScreen(): React.JSX.Element {
  const visibleTasks = useTaskStore(selectVisibleTasks);

  const allTasks = useTaskStore((state) => state.allTasks);

  const periodFilter = useTaskStore((state) => state.periodFilter);

  const serverFilter = useTaskStore((state) => state.serverFilter);

  const isLoading = useTaskStore((state) => state.isLoading);

  const error = useTaskStore((state) => state.error);

  const loadTasks = useTaskStore((state) => state.loadTasks);

  const loadTasksByStatus = useTaskStore((state) => state.loadTasksByStatus);

  const loadTasksByPriority = useTaskStore(
    (state) => state.loadTasksByPriority,
  );

  const setPeriodFilter = useTaskStore((state) => state.setPeriodFilter);

  useEffect(() => {
    if (allTasks.length === 0) {
      void loadTasks();
    }
  }, [allTasks.length, loadTasks]);

  const serverFilterKind = useMemo(() => {
    if (serverFilter.type === "STATUS") {
      return "STATUS" as const;
    }

    if (serverFilter.type === "PRIORITY") {
      return "PRIORITY" as const;
    }

    return "ALL" as const;
  }, [serverFilter]);

  const serverFilterValue = useMemo(() => {
    if (serverFilter.type === "STATUS") {
      return serverFilter.value;
    }

    if (serverFilter.type === "PRIORITY") {
      return serverFilter.value;
    }

    return null;
  }, [serverFilter]);

  const handleRefresh = async (): Promise<void> => {
    await loadTasks();
  };

  const handleTaskPress = (task: Task): void => {
    router.push({
      pathname: "/tasks/[id]",
      params: {
        id: task.id,
      },
    });
  };

  if (isLoading && allTasks.length === 0) {
    return (
      <View style={styles.screen}>
        <FlatList
          data={[1, 2, 3]}
          keyExtractor={(item) => String(item)}
          renderItem={() => <TaskCardSkeleton />}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          contentContainerStyle={styles.content}
        />
      </View>
    );
  }

  if (error && allTasks.length === 0) {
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
        ListHeaderComponent={
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>Tasks</Text>

              <Text style={styles.subtitle}>
                {visibleTasks.length}{" "}
                {visibleTasks.length === 1 ? "task" : "tasks"} visible
              </Text>
            </View>

            <Text
              accessibilityRole="button"
              onPress={() => {
                router.push("/tasks/create");
              }}
              style={styles.add}
            >
              + New
            </Text>

            <View style={styles.filters}>
              <TaskServerFilters
                selectedKind={serverFilterKind}
                selectedValue={serverFilterValue}
                loading={isLoading}
                onSelectAll={() => {
                  void loadTasks();
                }}
                onSelectStatus={(status: TaskStatus) => {
                  void loadTasksByStatus(status);
                }}
                onSelectPriority={(priority: TaskPriority) => {
                  void loadTasksByPriority(priority);
                }}
              />

              <Text style={styles.periodTitle}>Time</Text>

              <TaskPeriodFilters
                selected={periodFilter}
                onChange={setPeriodFilter}
              />
            </View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            title="No tasks found"
            description="Try another filter or create a new task."
            actionLabel="Create task"
            onAction={() => {
              router.push("/tasks/create");
            }}
          />
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading && allTasks.length > 0}
            onRefresh={() => {
              void handleRefresh();
            }}
            tintColor={colors.primary}
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    marginTop: spacing.xxl,
    backgroundColor: colors.background,
  },

  content: {
    flexGrow: 1,
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
  },

  header: {
    marginBottom: spacing.lg,
  },

  title: {
    color: colors.text,
    fontSize: typography.titleLarge,
    fontWeight: fontWeights.bold,
  },

  subtitle: {
    marginTop: spacing.xs,
    color: colors.textSecondary,
    fontSize: typography.bodySmall,
  },

  add: {
    alignSelf: "flex-start",
    marginTop: spacing.lg,
    color: colors.primary,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.bold,
  },

  filters: {
    marginTop: spacing.lg,
    gap: spacing.lg,
  },

  periodTitle: {
    color: colors.text,
    fontSize: typography.caption,
    fontWeight: fontWeights.bold,
  },

  separator: {
    height: spacing.md,
  },
});
