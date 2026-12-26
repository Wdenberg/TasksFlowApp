import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, StyleSheet, View } from "react-native";
import * as SplashScreen from "expo-splash-screen";
import { colors } from "@/constants/colors";
import { useAuthStore } from "@/stores/auth.store";
import { t, useLocale } from "@/i18n";

const wordmark = require("../../../assets/wordmark.png");
const notebook = require("../../../assets/splash-icon.png");

export function LaunchSplash() {
  useLocale();
  const restoring = useAuthStore((state) => state.isHydrating);
  const [ready, setReady] = useState(false);
  const [complete, setComplete] = useState(false);
  const [hidden, setHidden] = useState(false);
  const turn = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!ready) return;
    SplashScreen.hide();
    let mounted = true;
    let animation: Animated.CompositeAnimation | undefined;
    void AccessibilityInfo.isReduceMotionEnabled().catch(() => false).then((reduce) => {
      if (!mounted) return;
      animation = Animated.sequence([
        Animated.delay(reduce ? 250 : 600),
        Animated.timing(turn, {
          toValue: 1,
          duration: reduce ? 0 : 1000,
          easing: Easing.inOut(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.delay(reduce ? 200 : 420),
      ]);
      animation.start(({ finished }) => {
        if (finished && mounted) setComplete(true);
      });
    });
    return () => {
      mounted = false;
      animation?.stop();
    };
  }, [ready, turn]);

  useEffect(() => {
    if (!complete || restoring) return;
    const fade = Animated.timing(opacity, {
      toValue: 0, duration: 260, useNativeDriver: true,
    });
    fade.start(({ finished }) => {
      if (finished) setHidden(true);
    });
    return () => fade.stop();
  }, [complete, restoring, opacity]);

  if (hidden) return null;
  return (
    <Animated.View
      style={[styles.cover, { opacity }]}
      accessible
      accessibilityViewIsModal
      accessibilityLabel="Task Flow"
    >
      <Animated.View style={[styles.stage, {
        transform: [{ rotate: turn.interpolate({
          inputRange: [0, 1], outputRange: ["0deg", "360deg"],
        }) }],
      }]}>
        <Animated.Image
          source={wordmark}
          onLoadEnd={() => setReady(true)}
          fadeDuration={0}
          style={[styles.name, {
            opacity: turn.interpolate({ inputRange: [0, 0.35, 0.55, 1], outputRange: [1, 1, 0, 0] }),
            transform: [
              { scaleX: turn.interpolate({ inputRange: [0, 0.55, 1], outputRange: [1, 0.25, 0.25] }) },
              { scaleY: turn.interpolate({ inputRange: [0, 0.55, 1], outputRange: [1, 1.5, 1.5] }) },
            ],
          }]}
        />
        <Animated.Image
          source={notebook}
          fadeDuration={0}
          style={[styles.icon, {
            opacity: turn.interpolate({ inputRange: [0, 0.35, 0.55, 1], outputRange: [0, 0, 1, 1] }),
            transform: [{ scale: turn.interpolate({
              inputRange: [0, 0.4, 0.88, 1], outputRange: [0.3, 0.36, 1.06, 1],
            }) }],
          }]}
        />
      </Animated.View>
      {complete && restoring && (
        <View style={styles.wait}>
          <Animated.Text style={styles.label}>{t("Restoring session...")}</Animated.Text>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cover: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.primary,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 20,
  },
  stage: { width: 184, height: 184, alignItems: "center", justifyContent: "center" },
  name: { width: 184, height: 184 },
  icon: { position: "absolute", width: 144, height: 144 },
  wait: { position: "absolute", top: "50%", marginTop: 98 },
  label: { color: colors.onSlate, fontSize: 15 },
});
