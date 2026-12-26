import { t, useLocale } from "@/i18n";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors } from "@/constants/colors";
import { radius } from "@/constants/radius";
import { typography } from "@/constants/typography";

export default function TabLayout(): React.JSX.Element {
  useLocale();
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: colors.accentText,
        tabBarActiveBackgroundColor: colors.background,
        tabBarInactiveTintColor: colors.onSlateMuted,

        tabBarItemStyle: {
          marginHorizontal: 5,
          borderRadius: radius.pill,
          overflow: "hidden",
        },

        tabBarLabelStyle: {
          fontSize: typography.caption,
          fontWeight: "600",
        },

        tabBarStyle: {
          height: 72 + bottom,
          paddingHorizontal: 6,
          paddingTop: 8,
          paddingBottom: 8 + bottom,
          borderTopColor: colors.primary,
          backgroundColor: colors.primary,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t("Home"),
          tabBarAccessibilityLabel: t("Home"),
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons name={focused ? "home" : "home-outline"} color={color} size={size} />
          ),
        }}
      />

      <Tabs.Screen
        name="tasks"
        options={{
          title: t("Tasks"),
          tabBarAccessibilityLabel: t("Tasks"),
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons
              name={focused ? "checkmark-circle" : "checkmark-circle-outline"}
              color={color}
              size={size}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: t("Profile"),
          tabBarAccessibilityLabel: t("Profile"),
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons name={focused ? "person" : "person-outline"} color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
