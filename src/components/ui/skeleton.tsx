import { useEffect } from "react";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useReducedMotion } from "@/src/hooks/use-reduced-motion";

export function HomeSkeleton() {
  const reducedMotion = useReducedMotion();
  const opacity = useSharedValue(0.45);

  useEffect(() => {
    if (!reducedMotion) opacity.value = withRepeat(withTiming(0.85, { duration: 700 }), -1, true);
  }, [opacity, reducedMotion]);

  const animatedStyle = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      accessibilityLabel="Refreshing session information"
      accessibilityRole="progressbar"
      className="mb-6 rounded-card bg-slate-200 p-6"
      style={animatedStyle}
    >
      <Animated.View className="h-7 w-28 rounded-full bg-slate-300" />
      <Animated.View className="mt-8 h-6 w-4/5 rounded-lg bg-slate-300" />
      <Animated.View className="mt-3 h-4 w-2/5 rounded-lg bg-slate-300" />
      <Animated.View className="mt-7 h-14 rounded-control bg-slate-300" />
    </Animated.View>
  );
}
