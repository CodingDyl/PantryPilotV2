import { useState } from 'react';
import { View, Text, Pressable, Alert, ActivityIndicator } from 'react-native';
import { ClaudeMenuService } from '@/lib/claude/ClaudeMenuService';
import { AppwriteMenuService } from '@/lib/appwrite/AppwriteMenuService';
import { useWeeklyMenuStore } from '@/store/useWeeklyMenuStore';
import { DAY_LABEL_MAP } from '@/components/menu/WeeklyMenuCard.constants';
import Icon from '@/components/shared/Icon';
import { colors, fonts, radius, shadow } from '@/constants/Theme';
import type { SwapMealButtonProps } from './SwapMealButton.types';

export default function SwapMealButton({ mealId, dayOfWeek, onSwapComplete }: SwapMealButtonProps) {
  const [isSwapping, setIsSwapping] = useState(false);
  const [swapError, setSwapError] = useState<string | null>(null);

  const handleSwapPress = () => {
    const dayLabel = DAY_LABEL_MAP[dayOfWeek] ?? dayOfWeek;
    Alert.alert(
      'Swap this dinner?',
      `We'll replace ${dayLabel}'s meal with something new. Your other dinners won't change.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Swap It', onPress: performSwap },
      ],
    );
  };

  const performSwap = async () => {
    setIsSwapping(true);
    setSwapError(null);
    try {
      const newMealData = await ClaudeMenuService.swapMeal(dayOfWeek, mealId);
      const updatedMeal = await AppwriteMenuService.swapMeal(mealId, newMealData);
      useWeeklyMenuStore.getState().swapMealInStore(mealId, updatedMeal);
      onSwapComplete(updatedMeal);
    } catch {
      setSwapError("Couldn't swap this meal. Please try again.");
    } finally {
      setIsSwapping(false);
    }
  };

  return (
    <View>
      <Pressable
        onPress={handleSwapPress}
        disabled={isSwapping}
        style={({ pressed }) => ({
          height: 56,
          borderRadius: radius.md,
          backgroundColor: pressed ? colors.accentDark : colors.accent,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 9,
          opacity: isSwapping ? 0.85 : 1,
          ...(isSwapping ? {} : shadow.sm),
        })}
      >
        {isSwapping ? (
          <>
            <ActivityIndicator color={colors.onDark} size="small" />
            <Text style={{ fontFamily: fonts.medium, fontSize: 16, color: colors.onDark }}>
              Finding a replacement…
            </Text>
          </>
        ) : (
          <>
            <Icon name="swap" color={colors.onDark} size={19} strokeWidth={2.2} />
            <Text style={{ fontFamily: fonts.medium, fontSize: 16, color: colors.onDark, letterSpacing: 0.2 }}>
              Swap This Meal
            </Text>
          </>
        )}
      </Pressable>

      {swapError ? (
        <Text
          style={{
            fontFamily: fonts.body,
            fontSize: 13,
            color: colors.danger,
            textAlign: 'center',
            marginTop: 8,
          }}
        >
          {swapError}
        </Text>
      ) : null}
    </View>
  );
}
