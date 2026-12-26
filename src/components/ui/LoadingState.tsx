import { useEffect, useRef } from "react";
import { AccessibilityInfo, Animated, StyleSheet, View } from "react-native";
import { colors } from "@/constants/colors";
import { t, useLocale } from "@/i18n";
import { TaskCardSkeleton } from "@/components/tasks/TaskCardSkeleton";
import { Skeleton } from "./Skeleton";

type Screen = "home" | "tasks" | "profile" | "detail" | "taskForm" | "profileForm";

function Chips() {
  return (
    <View style={styles.row}>
      {[1, 2, 3].map((key) => <Skeleton key={key} width="30%" height={36} borderRadius={20} />)}
    </View>
  );
}

function Content({ screen }: { screen: Screen }) {
  switch (screen) {
    case "home":
      return (
        <>
          <View style={styles.row}>
            <View style={styles.lines}>
              <Skeleton width="42%" height={14} />
              <Skeleton width="75%" height={28} />
              <Skeleton width="60%" height={12} />
            </View>
            <Skeleton width={48} height={48} borderRadius={24} />
          </View>
          <Skeleton width="50%" height={22} />
          <View style={styles.row}>
            {[1, 2, 3].map((key) => (
              <View key={key} style={[styles.card, styles.stat]}>
                <Skeleton width={26} height={5} />
                <Skeleton width="65%" height={26} />
                <Skeleton width="90%" height={12} />
              </View>
            ))}
          </View>
          <Skeleton width="100%" height={168} borderRadius={20} />
          <Chips />
          <TaskCardSkeleton />
        </>
      );
    case "tasks":
      return (
        <>
          <Skeleton width="44%" height={28} />
          <Skeleton width="32%" height={14} />
          <Chips />
          <Chips />
          <Chips />
          <TaskCardSkeleton />
          <TaskCardSkeleton />
        </>
      );
    case "profile":
      return (
        <>
          <Skeleton width="40%" height={30} />
          <Skeleton width="68%" height={16} />
          <View style={[styles.card, styles.center]}>
            <Skeleton width={80} height={80} borderRadius={40} />
            <Skeleton width="52%" height={20} />
            <Skeleton width="74%" height={14} />
            <Skeleton width="100%" height={2} />
            <Skeleton width="88%" height={16} />
          </View>
          <Skeleton width="100%" height={44} borderRadius={24} />
          <Skeleton width="100%" height={44} borderRadius={24} />
          <Skeleton width="100%" height={54} />
        </>
      );
    case "detail":
      return (
        <>
          <Chips />
          <Skeleton width="84%" height={30} />
          <Skeleton width="100%" height={16} />
          <Skeleton width="62%" height={16} />
          <TaskCardSkeleton />
          <Skeleton width="42%" height={22} />
          <Skeleton width="100%" height={56} />
          <Skeleton width="100%" height={56} />
        </>
      );
    default:
      return (
        <>
          <Skeleton width="35%" height={14} />
          <Skeleton width="72%" height={28} />
          <Skeleton width="90%" height={16} />
          <Skeleton width="38%" height={14} />
          <Skeleton width="100%" height={52} />
          <Skeleton width="40%" height={14} />
          <Skeleton width="100%" height={screen === "taskForm" ? 112 : 52} />
          {screen === "taskForm" && <><Chips /><Chips /></>}
          <Skeleton width="100%" height={52} />
        </>
      );
  }
}

export function LoadingState({ screen }: { screen: Screen }) {
  useLocale();
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const fade = (toValue: number) => Animated.timing(opacity, {
      toValue, duration: 750, useNativeDriver: true, isInteraction: false,
    });
    const pulse = Animated.loop(Animated.sequence([fade(0.48), fade(1)]));
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (mounted && !reduced) pulse.start();
    });
    return () => {
      mounted = false;
      pulse.stop();
    };
  }, [opacity]);

  return (
    <Animated.View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={t("Loading...")}
      style={[styles.screen, { opacity }]}
    >
      <Content screen={screen} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1, backgroundColor: colors.background, padding: 20, paddingTop: 48,
    gap: 18, overflow: "hidden",
  },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  lines: { flex: 1, gap: 8 },
  card: { padding: 16, borderRadius: 20, gap: 14, backgroundColor: colors.surface },
  stat: { flex: 1 },
  center: { alignItems: "center", paddingVertical: 28 },
});
