import { StyleSheet, View } from "react-native";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { spacing } from "@/constants/spacing";

import { Skeleton } from "@/components/ui/Skeleton";

export function TaskCardSkeleton(): React.JSX.Element {
  return (
    <View style={styles.card}>
      <View style={styles.row}>
        <Skeleton width={94} height={28} borderRadius={radius.pill} />

        <Skeleton width={64} height={28} borderRadius={radius.pill} />
      </View>

      <Skeleton width="82%" height={22} />

      <Skeleton width="100%" height={16} />

      <Skeleton width="72%" height={16} />

      <View style={styles.meta}>
        <Skeleton width={94} height={14} />

        <Skeleton width={62} height={14} />
      </View>

      <Skeleton width="100%" height={6} borderRadius={radius.pill} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    padding: spacing.lg,
    gap: spacing.md,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  meta: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
});
