import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
} from "react-native";

import { PencilWriting } from "./PencilWriting";
import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { fontWeights, typography } from "@/constants/typography";

interface PrimaryButtonProps {
  label: string;
  onPress: () => void;
  loading?: boolean;
  writingLabel?: string;
  disabled?: boolean;
}

export function PrimaryButton({
  label,
  onPress,
  loading = false,
  writingLabel,
  disabled = false,
}: PrimaryButtonProps): React.JSX.Element {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={loading && writingLabel ? writingLabel : label}
      accessibilityState={{
        disabled: isDisabled,
        busy: loading,
      }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && !isDisabled && styles.pressed,
        isDisabled && !(loading && writingLabel) && styles.disabled,
      ]}
    >
      {loading && writingLabel ? (
        <PencilWriting label={writingLabel} />
      ) : loading ? (
        <ActivityIndicator color={colors.white} />
      ) : (
        <Text style={styles.label}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.lg,
    backgroundColor: colors.accent,
    paddingHorizontal: 20,
  },

  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },

  disabled: {
    opacity: 0.55,
  },

  label: {
    color: colors.white,
    fontSize: typography.titleSmall,
    fontWeight: fontWeights.bold,
  },
});
