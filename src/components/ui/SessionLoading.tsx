import { loginOverlayDelay } from "@/constants/login";
import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, Image, StyleSheet, Text, View } from "react-native";
import { colors } from "@/constants/colors";
import { t, useLocale } from "@/i18n";
import { useAuthStore } from "@/stores/auth.store";

export function SessionLoading() {
  useLocale();
  const signingIn = useAuthStore((state) => state.isSigningIn);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (!signingIn) {
      setActive(false);
      return;
    }
    const timer = setTimeout(() => setActive(true), loginOverlayDelay);
    return () => clearTimeout(timer);
  }, [signingIn]);
  const [visible, setVisible] = useState(false);
  const startedAt = useRef(0);
  const opacity = useRef(new Animated.Value(active ? 1 : 0)).current;
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (active) {
      startedAt.current = Date.now();
      setVisible(true);
      Animated.timing(opacity, {
        toValue: 1, duration: 150, useNativeDriver: true, isInteraction: false,
      }).start();
      return;
    }

    if (!startedAt.current) return;
    // Avoid flashing the overlay if the request finishes during its fade-in.
    const remaining = Math.max(0, 400 - (Date.now() - startedAt.current));
    const timer = setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 0, duration: 280, useNativeDriver: true, isInteraction: false,
      }).start(({ finished }) => {
        if (finished) setVisible(false);
      });
    }, remaining);
    return () => {
      clearTimeout(timer);
      opacity.stopAnimation();
    };
  }, [active, opacity]);

  useEffect(() => {
    if (!visible) return;
    const loop = Animated.loop(Animated.timing(progress, {
      toValue: 1,
      duration: 1250,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
      isInteraction: false,
    }));
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (!mounted) return;
      if (reduced) progress.setValue(0.5);
      else loop.start();
    });
    return () => {
      mounted = false;
      loop.stop();
      progress.setValue(0);
    };
  }, [visible, progress]);

  if (!visible && !active) return null;
  const message = t("Signing in...");
  return (
    <Animated.View
      style={[styles.overlay, { opacity }]}
      accessibilityViewIsModal
      accessibilityLiveRegion="polite"
      accessibilityRole="progressbar"
      accessibilityLabel={message}
      accessible
    >
      <Image source={require("../../../assets/splash-icon.png")} style={styles.logo} />
      <Text style={styles.brand}>Task Flow</Text>
      <Text style={styles.message}>{message}</Text>
      <View style={styles.track}>
        <Animated.View style={[styles.bar, {
          transform: [{ translateX: progress.interpolate({
            inputRange: [0, 1], outputRange: [-64, 176],
          }) }],
        }]} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  logo: { width: 88, height: 88 },
  brand: { color: colors.white, fontSize: 30, fontWeight: "700", marginTop: 16 },
  message: { color: colors.onSlate, fontSize: 16, marginTop: 8 },
  track: {
    width: 176, height: 5, borderRadius: 5, marginTop: 26,
    overflow: "hidden", backgroundColor: colors.tabSelected,
  },
  bar: { width: 64, height: 5, borderRadius: 5, backgroundColor: colors.accent },
});
