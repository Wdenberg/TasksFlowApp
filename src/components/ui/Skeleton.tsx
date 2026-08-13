import { StyleSheet, View, type ViewStyle } from "react-native";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";

interface SkeletonProps {
  width: number | `${number}%`;
  height: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export function Skeleton({
  width,
  height,
  borderRadius = radius.md,
  style,
}: SkeletonProps): React.JSX.Element {
  return (
    <View
      style={[
        styles.base,
        {
          width,
          height,
          borderRadius,
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.border,
  },
});
