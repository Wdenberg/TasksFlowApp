import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { fontWeights, typography } from "@/constants/typography";

interface SecondaryButtonProps {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  destructive?: boolean;
}

export function SecondaryButton({
  label,
  onPress,
  loading = false,
  disabled = false,
  destructive = false,
}: SecondaryButtonProps): React.JSX.Element {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{
        disabled: isDisabled,
        busy: loading,
      }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        destructive && styles.destructive,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={destructive ? colors.white : colors.text} />
      ) : (
        <Text style={[styles.label, destructive && styles.destructiveLabel]}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    paddingHorizontal: 20,
  },

  destructive: {
    borderColor: colors.danger,
    backgroundColor: colors.danger,
  },

  label: {
    color: colors.text,
    fontSize: typography.bodySmall,
    fontWeight: fontWeights.semibold,
  },

  destructiveLabel: {
    color: colors.white,
  },

  pressed: {
    opacity: 0.8,
  },

  disabled: {
    opacity: 0.55,
  },
});
