import { useRef } from 'react';
import { Animated, Pressable, View, Text } from 'react-native';
import Icon from '@/components/shared/Icon';
import { colors, fonts, radius, shadow } from '@/constants/Theme';
import { DAY_SHORT_MAP } from './WeeklyMenuCard.constants';
import type { WeeklyMenuCardProps } from './WeeklyMenuCard.types';

function getTodayDayKey(): string {
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  return days[new Date().getDay()] ?? 'monday';
}

export default function WeeklyMenuCard({
  dayOfWeek,
  mealName,
  description,
  prepTimeMinutes,
  cookTimeMinutes,
  isSwapped,
  onPress,
}: WeeklyMenuCardProps) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const totalTime = prepTimeMinutes + cookTimeMinutes;
  const isToday = getTodayDayKey() === dayOfWeek;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, { toValue: 0.975, useNativeDriver: true, speed: 50, bounciness: 0 }).start();
  };
  const handlePressOut = () => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, speed: 40, bounciness: 4 }).start();
  };

  return (
    <Pressable onPress={onPress} onPressIn={handlePressIn} onPressOut={handlePressOut}>
      <Animated.View
        style={{
          backgroundColor: colors.ivory,
          borderRadius: radius.lg,
          borderWidth: 1,
          borderColor: isToday ? colors.green : colors.border,
          overflow: 'hidden',
          transform: [{ scale: scaleAnim }],
          ...shadow.sm,
        }}
      >
        <View style={{ flexDirection: 'row' }}>
          {/* Accent rail — deep green on today, faint sand otherwise */}
          <View style={{ width: 4, backgroundColor: isToday ? colors.green : colors.sand }} />

          <View style={{ flex: 1, padding: 18 }}>
            {/* Row 1: Day chip + optional TODAY badge · time */}
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 12,
              }}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View
                  style={{
                    backgroundColor: isToday ? colors.green : colors.greenTint,
                    borderRadius: radius.pill,
                    paddingHorizontal: 11,
                    paddingVertical: 4,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: fonts.medium,
                      fontSize: 11,
                      color: isToday ? colors.onDark : colors.green,
                      letterSpacing: 1,
                    }}
                  >
                    {DAY_SHORT_MAP[dayOfWeek] ?? dayOfWeek.slice(0, 3).toUpperCase()}
                  </Text>
                </View>
                {isToday && (
                  <View
                    style={{
                      backgroundColor: colors.accentTint,
                      borderRadius: radius.pill,
                      paddingHorizontal: 9,
                      paddingVertical: 3,
                    }}
                  >
                    <Text style={{ fontFamily: fonts.medium, fontSize: 10, color: colors.accentDark, letterSpacing: 0.6 }}>
                      TODAY
                    </Text>
                  </View>
                )}
              </View>

              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <Icon name="clock" color={colors.accent} size={14} strokeWidth={2.2} />
                <Text style={{ fontFamily: fonts.medium, fontSize: 12.5, color: colors.accentDark }}>
                  {totalTime} min
                </Text>
              </View>
            </View>

            {/* Meal name + arrow */}
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
              <Text
                style={{ fontFamily: fonts.heading, fontSize: 19, color: colors.ink, flex: 1, lineHeight: 26 }}
                numberOfLines={2}
              >
                {mealName}
              </Text>
              <View
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: radius.pill,
                  backgroundColor: colors.greenTint,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginTop: 2,
                  flexShrink: 0,
                }}
              >
                <Icon name="chevron-right" color={colors.green} size={16} strokeWidth={2.4} />
              </View>
            </View>

            {/* Description */}
            <Text
              style={{ fontFamily: fonts.body, fontSize: 13, color: colors.muted, marginTop: 6, lineHeight: 19 }}
              numberOfLines={2}
            >
              {description}
            </Text>

            {/* Swapped badge */}
            {isSwapped && (
              <View
                style={{
                  marginTop: 12,
                  alignSelf: 'flex-start',
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 5,
                  backgroundColor: colors.accentTint,
                  borderRadius: radius.pill,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                }}
              >
                <Icon name="swap" color={colors.accentDark} size={11} strokeWidth={2.4} />
                <Text style={{ fontFamily: fonts.medium, fontSize: 11, color: colors.accentDark }}>Swapped</Text>
              </View>
            )}
          </View>
        </View>
      </Animated.View>
    </Pressable>
  );
}
