import { Redirect } from "expo-router";
import { StyleSheet, View } from "react-native";

import { colors } from "@/constants/colors";
import { useAuthStore } from "@/stores/auth.store";

export default function Index(): React.JSX.Element {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return (
    <View style={styles.container}>
      {isAuthenticated ? (
        <Redirect href="/(tabs)" />
      ) : (
        <Redirect href="/(auth)/login" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
