import React, { useEffect, useRef } from 'react';
import { Animated, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radius } from '@/constants/Theme';
import type { ToastNotificationProps } from './ToastNotification.types';
import type { ToastType } from '@/hooks/useToast';

const BG: Record<ToastType, string> = {
  success: colors.green,
  error: colors.accentDark,
  info: colors.muted,
};

export default function ToastNotification({ message, type, onHide }: ToastNotificationProps) {
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(80)).current;

  useEffect(() => {
    if (message) {
      Animated.timing(translateY, {
        toValue: 0,
        duration: 260,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(translateY, {
        toValue: 80,
        duration: 220,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) onHide();
      });
    }
  }, [message, translateY, onHide]);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        bottom: insets.bottom + 20,
        left: 20,
        right: 20,
        zIndex: 9999,
        transform: [{ translateY }],
      }}
      accessibilityLiveRegion={type === 'error' ? 'assertive' : 'polite'}
      accessibilityRole="alert"
    >
      <View
        style={{
          backgroundColor: BG[type],
          borderRadius: radius.sm,
          paddingHorizontal: 16,
          paddingVertical: 13,
        }}
      >
        <Text
          style={{
            fontFamily: fonts.medium,
            fontSize: 14,
            color: colors.cream,
            lineHeight: 20,
          }}
        >
          {message}
        </Text>
      </View>
    </Animated.View>
  );
}
