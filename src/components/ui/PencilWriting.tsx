import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, View } from "react-native";

import { colors } from "@/constants/colors";
import { fontWeights, typography } from "@/constants/typography";

import { writingDuration } from "@/utils/writing";

export function PencilWriting({ label }: { label: string }) {
  const [width, setWidth] = useState(0);
  const [reduced, setReduced] = useState<boolean | null>(null);
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (mounted) setReduced(value);
    }).catch(() => {
      if (mounted) setReduced(true);
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!width || reduced !== false) return;
    const writing = Animated.timing(progress, {
      toValue: 1,
      duration: writingDuration,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: true,
      isInteraction: false,
    });
    writing.start();
    return () => writing.stop();
  }, [progress, reduced, width]);

  if (reduced) return <Text style={styles.label}>{label}</Text>;

  // Move the clipping edge with the pencil while the lettering stays still.
  const edge = progress.interpolate({ inputRange: [0, 1], outputRange: [-width, 0] });
  const strokes = Array.from({ length: 21 }, (_, i) => i / 20);
  const lift = progress.interpolate({
    inputRange: strokes,
    outputRange: strokes.map((_, i) => i === 20 ? -5 : i % 2 ? -7 : 0),
  });

  return (
    <View style={styles.row}>
      <Animated.View style={[styles.clip, { transform: [{ translateX: edge }] }]}>
        <Animated.Text
          onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
          numberOfLines={1}
          style={[styles.label, {
            opacity: width ? 1 : 0,
            transform: [{ translateX: Animated.multiply(edge, -1) }],
          }]}
        >
          {label}
        </Animated.Text>
      </Animated.View>
      <Animated.View style={[styles.pen, {
        transform: [{ translateX: edge }, { translateY: lift }, { rotate: "-48deg" }],
      }]}>
        <View style={styles.tip} />
        <View style={styles.body} />
        <View style={styles.cap} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", paddingRight: 24 },
  clip: { overflow: "hidden" },
  label: {
    color: colors.white,
    fontSize: typography.titleSmall,
    fontStyle: "italic",
    fontWeight: fontWeights.bold,
    paddingHorizontal: 2,
  },
  pen: {
    width: 25,
    height: 7,
    flexDirection: "row",
    alignItems: "center",
    transformOrigin: "left center",
    top: 7,
  },
  tip: {
    borderLeftWidth: 0,
    borderRightWidth: 6,
    borderTopWidth: 3.5,
    borderBottomWidth: 3.5,
    borderColor: "transparent",
    borderRightColor: colors.white,
  },
  body: { width: 13, height: 7, backgroundColor: colors.white },
  cap: {
    width: 4,
    height: 7,
    marginLeft: 2,
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
    backgroundColor: colors.white,
  },
});
