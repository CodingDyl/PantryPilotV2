import { useEffect, useRef, useState } from 'react';
import { View, Text, Animated, Easing, Dimensions } from 'react-native';
import PantryPilotLogo from '@/components/shared/PantryPilotLogo';

const LOADING_MESSAGES = [
  "Thinking about Monday's dinner…",
  "Checking what's fresh at Checkers…",
  'Building your week…',
  'Picking seasonal ingredients…',
  'Almost ready…',
];

// How far the bar fills after each message (0–1)
const STAGE_TARGETS = [0.14, 0.34, 0.56, 0.76, 0.92];

const BAR_WIDTH = Dimensions.get('window').width - 64;

export default function WeekGenerationLoadingView() {
  const [messageIndex, setMessageIndex] = useState(0);

  const progressAnim = useRef(new Animated.Value(0)).current;
  const messageOpacity = useRef(new Animated.Value(1)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;
  const dotScales = useRef(LOADING_MESSAGES.map((_, i) => new Animated.Value(i === 0 ? 1 : 0.6))).current;

  // Initial progress burst + message cycling
  useEffect(() => {
    // First stage fill
    Animated.timing(progressAnim, {
      toValue: STAGE_TARGETS[0],
      duration: 900,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();

    let stage = 0;

    const interval = setInterval(() => {
      stage = Math.min(stage + 1, STAGE_TARGETS.length - 1);
      const nextTarget = STAGE_TARGETS[stage];

      // Advance bar
      Animated.timing(progressAnim, {
        toValue: nextTarget,
        duration: 650,
        easing: Easing.out(Easing.quad),
        useNativeDriver: false,
      }).start();

      // Shrink previous dot, grow new dot
      const prevStage = stage - 1;
      Animated.parallel([
        Animated.spring(dotScales[prevStage], {
          toValue: 0.6,
          useNativeDriver: true,
          speed: 20,
          bounciness: 0,
        }),
        Animated.spring(dotScales[stage], {
          toValue: 1,
          useNativeDriver: true,
          speed: 20,
          bounciness: 4,
        }),
      ]).start();

      // Fade message out → swap text → fade in
      Animated.timing(messageOpacity, {
        toValue: 0,
        duration: 180,
        useNativeDriver: true,
      }).start(() => {
        setMessageIndex(stage);
        Animated.timing(messageOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      });
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  // Shimmer loop
  useEffect(() => {
    Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 1800,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ).start();
  }, []);

  const filledWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, BAR_WIDTH],
  });

  const shimmerX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-80, BAR_WIDTH + 80],
  });

  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F1EAE2',
        paddingHorizontal: 32,
      }}
    >
      {/* Logo */}
      <PantryPilotLogo size={64} color="#1F4036" />

      {/* Title */}
      <Text
        style={{
          fontFamily: 'PlayfairDisplay_700Bold',
          fontSize: 26,
          color: '#1F4036',
          textAlign: 'center',
          marginTop: 28,
          marginBottom: 8,
        }}
      >
        Cooking up your week
      </Text>

      {/* Cycling message with fade */}
      <Animated.Text
        style={{
          fontFamily: 'DMSans_400Regular',
          fontSize: 15,
          color: '#727B64',
          textAlign: 'center',
          lineHeight: 22,
          marginBottom: 44,
          minHeight: 22,
          opacity: messageOpacity,
        }}
      >
        {LOADING_MESSAGES[messageIndex]}
      </Animated.Text>

      {/* Progress bar track */}
      <View
        style={{
          width: BAR_WIDTH,
          height: 6,
          backgroundColor: '#E1D8CC',
          borderRadius: 100,
          overflow: 'hidden',
        }}
      >
        {/* Filled portion */}
        <Animated.View
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: filledWidth,
            backgroundColor: '#CD822D',
            borderRadius: 100,
            overflow: 'hidden',
          }}
        >
          {/* Shimmer highlight gliding across the fill */}
          <Animated.View
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              width: 56,
              backgroundColor: 'rgba(255, 255, 255, 0.38)',
              transform: [{ translateX: shimmerX }],
            }}
          />
        </Animated.View>
      </View>

      {/* Stage dots */}
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 16, alignItems: 'center' }}>
        {LOADING_MESSAGES.map((_, i) => (
          <Animated.View
            key={i}
            style={{
              width: 7,
              height: 7,
              borderRadius: 100,
              backgroundColor: i <= messageIndex ? '#CD822D' : '#D7DDD0',
              transform: [{ scale: dotScales[i] }],
            }}
          />
        ))}
      </View>

      {/* Estimated time hint */}
      <Text
        style={{
          fontFamily: 'DMSans_400Regular',
          fontSize: 12,
          color: '#CEC3B1',
          textAlign: 'center',
          marginTop: 32,
          letterSpacing: 0.2,
        }}
      >
        This usually takes about 30 seconds
      </Text>
    </View>
  );
}
