import { useEffect, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import * as Haptics from "expo-haptics";

export function FlipCard({ front, back }: { front: ReactNode; back: ReactNode }) {
  const [flipped, setFlipped] = useState(false);
  const reduced = useRef(false);
  const swiped = useRef(false);
  const startX = useRef(0);
  const rotation = useSharedValue(0);
  const fade = useSharedValue(0);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      reduced.current = value;
    });
  }, []);

  function turn() {
    const next = !flipped;
    setFlipped(next);
    Haptics.selectionAsync().catch(() => undefined);
    if (reduced.current) {
      fade.value = withTiming(next ? 1 : 0, { duration: 280 });
      return;
    }
    rotation.value = withTiming(next ? 180 : 0, { duration: 900 });
  }

  const frontStyle = useAnimatedStyle(() => {
    if (reduced.current) return { opacity: 1 - fade.value };
    return {
      transform: [{ perspective: 1400 }, { rotateY: `${rotation.value}deg` }],
    };
  });
  const backStyle = useAnimatedStyle(() => {
    if (reduced.current) return { opacity: fade.value };
    return {
      transform: [{ perspective: 1400 }, { rotateY: `${rotation.value + 180}deg` }],
    };
  });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={flipped ? "Turn the card back" : "Turn the card"}
      onPress={() => {
        if (swiped.current) {
          swiped.current = false;
          return;
        }
        turn();
      }}
      onTouchStart={(event) => {
        startX.current = event.nativeEvent.pageX;
      }}
      onTouchEnd={(event) => {
        const dx = event.nativeEvent.pageX - startX.current;
        if (Math.abs(dx) > 48) {
          swiped.current = true;
          turn();
        }
      }}
    >
      <View style={styles.scene}>
        <Animated.View pointerEvents={flipped ? "none" : "box-none"} style={[styles.face, { zIndex: flipped ? 0 : 2 }, frontStyle]}>{front}</Animated.View>
        <Animated.View pointerEvents={flipped ? "box-none" : "none"} style={[styles.face, { zIndex: flipped ? 2 : 0 }, backStyle]}>{back}</Animated.View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scene: { minHeight: 460 },
  face: { backfaceVisibility: "hidden", position: "absolute", top: 0, left: 0, right: 0, minHeight: 460 },
  back: {},
});
