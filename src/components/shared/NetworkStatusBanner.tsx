// src/components/shared/NetworkStatusBanner.tsx
import React, { useEffect, useRef } from 'react';
import { Animated, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '@/constants/Theme';
import type { NetworkStatusBannerProps } from './NetworkStatusBanner.types';

export default function NetworkStatusBanner({ isOnline }: NetworkStatusBannerProps) {
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(-44)).current;

  useEffect(() => {
    Animated.timing(translateY, {
      toValue: isOnline ? -44 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isOnline, translateY]);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: insets.top,
        left: 0,
        right: 0,
        zIndex: 999,
        backgroundColor: colors.accentDark,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
        transform: [{ translateY }],
      }}
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
    >
      <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: colors.cream }}>
        No internet connection
      </Text>
    </Animated.View>
  );
}
