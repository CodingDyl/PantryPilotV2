import { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, Pressable, Alert, ActivityIndicator } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useWeeklyMenuStore } from '@/store/useWeeklyMenuStore';
import { ClaudeMenuService } from '@/lib/claude/ClaudeMenuService';
import { AppwriteMenuService } from '@/lib/appwrite/AppwriteMenuService';
import { DAY_LABEL_MAP } from '@/components/menu/WeeklyMenuCard.constants';
import RecipeMetaBadge from '@/components/recipe/RecipeMetaBadge';
import RecipeIngredientList from '@/components/recipe/RecipeIngredientList';
import RecipeStepList from '@/components/recipe/RecipeStepList';
import SectionHeading from '@/components/shared/SectionHeading';
import Icon from '@/components/shared/Icon';
import { colors, fonts, radius } from '@/constants/Theme';
import { AnalyticsService } from '@/lib/analytics/AnalyticsService';

function HeaderIconButton({
  name,
  color,
  onPress,
  disabled,
  loading,
}: {
  name: 'arrow-left' | 'swap';
  color: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={10}
      style={({ pressed }) => ({
        width: 40,
        height: 40,
        borderRadius: radius.pill,
        backgroundColor: 'rgba(255,255,255,0.10)',
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed || disabled ? 0.6 : 1,
      })}
    >
      {loading ? <ActivityIndicator color={color} size="small" /> : <Icon name={name} color={color} size={20} />}
    </Pressable>
  );
}

export default function MealDetailScreen() {
  const { mealId } = useLocalSearchParams<{ mealId: string }>();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const meal = useWeeklyMenuStore((s) => s.meals.find((m) => m.$id === mealId));
  const [isSwapping, setIsSwapping] = useState(false);
  const isAlertOpen = useRef(false);

  useEffect(() => {
    if (meal) {
      AnalyticsService.track('meal_viewed');
    }
  }, [meal]);

  const handleSwapPress = () => {
    if (!meal || isAlertOpen.current) return;
    isAlertOpen.current = true;
    const dayLabel = DAY_LABEL_MAP[meal.dayOfWeek] ?? meal.dayOfWeek;
    Alert.alert(
      'Swap this dinner?',
      `We'll replace ${dayLabel}'s meal with something new. Your other dinners won't change.`,
      [
        { text: 'Cancel', style: 'cancel', onPress: () => { isAlertOpen.current = false; } },
        { text: 'Swap It', onPress: () => { isAlertOpen.current = false; performSwap(); } },
      ],
    );
  };

  const performSwap = async () => {
    if (!meal) return;
    setIsSwapping(true);
    try {
      const newMealData = await ClaudeMenuService.swapMeal(meal.dayOfWeek, meal.$id ?? '');
      const updatedMeal = await AppwriteMenuService.swapMeal(meal.$id ?? '', newMealData);
      useWeeklyMenuStore.getState().swapMealInStore(meal.$id ?? '', updatedMeal);
      AnalyticsService.track('meal_swapped');
    } catch {
      AnalyticsService.track('swap_error');
      Alert.alert('Swap failed', "Couldn't swap this meal. Please try again.");
    } finally {
      setIsSwapping(false);
    }
  };

  const stackScreen = <Stack.Screen options={{ headerShown: false }} />;

  if (!meal) {
    return (
      <>
        {stackScreen}
        <View style={{ flex: 1, backgroundColor: colors.cream }}>
          <View
            style={{
              backgroundColor: colors.green,
              paddingTop: insets.top + 8,
              paddingBottom: 14,
              paddingHorizontal: 16,
            }}
          >
            <HeaderIconButton name="arrow-left" color={colors.onDark} onPress={() => router.back()} />
          </View>
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 }}>
            <Text style={{ fontFamily: fonts.heading, fontSize: 22, color: colors.green, marginBottom: 8, textAlign: 'center' }}>
              Meal not found
            </Text>
            <Text style={{ fontFamily: fonts.body, fontSize: 15, color: colors.muted, textAlign: 'center', marginBottom: 28 }}>
              This meal could not be loaded.
            </Text>
            <Pressable
              onPress={() => router.back()}
              style={{ backgroundColor: colors.green, borderRadius: radius.md, paddingHorizontal: 24, paddingVertical: 14 }}
            >
              <Text style={{ fontFamily: fonts.medium, color: colors.onDark, fontSize: 15 }}>Go Back</Text>
            </Pressable>
          </View>
        </View>
      </>
    );
  }

  const totalTime = meal.prepTimeMinutes + meal.cookTimeMinutes;

  return (
    <>
      {stackScreen}
      <View style={{ flex: 1, backgroundColor: colors.cream }}>
        {/* Header — back · day · swap */}
        <View
          style={{
            backgroundColor: colors.green,
            paddingTop: insets.top + 8,
            paddingBottom: 14,
            paddingHorizontal: 16,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <HeaderIconButton name="arrow-left" color={colors.onDark} onPress={() => router.back()} />
          <Text style={{ fontFamily: fonts.medium, fontSize: 15, color: colors.onDark, letterSpacing: 0.4 }}>
            {DAY_LABEL_MAP[meal.dayOfWeek] ?? ''}
          </Text>
          <HeaderIconButton
            name="swap"
            color={colors.accent}
            onPress={handleSwapPress}
            disabled={isSwapping}
            loading={isSwapping}
          />
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Meal name + total time */}
          <View style={{ paddingHorizontal: 20, paddingTop: 28, paddingBottom: 4 }}>
            <Text style={{ fontFamily: fonts.heading, fontSize: 30, color: colors.ink, lineHeight: 38 }}>
              {meal.mealName}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 }}>
              <Icon name="clock" color={colors.accent} size={15} strokeWidth={2.2} />
              <Text style={{ fontFamily: fonts.medium, fontSize: 13, color: colors.accentDark, letterSpacing: 0.2 }}>
                {totalTime} min total
              </Text>
            </View>
          </View>

          {/* Meta badges */}
          <View style={{ flexDirection: 'row', gap: 10, marginHorizontal: 20, marginTop: 18 }}>
            <RecipeMetaBadge icon="clock" label="Prep" value={`${meal.prepTimeMinutes} min`} />
            <RecipeMetaBadge icon="flame" label="Cook" value={`${meal.cookTimeMinutes} min`} />
            <RecipeMetaBadge icon="users" label="Serves" value={String(meal.servings)} />
          </View>

          {/* Description */}
          <Text
            style={{
              fontFamily: fonts.body,
              fontSize: 15,
              color: colors.muted,
              lineHeight: 24,
              paddingHorizontal: 20,
              marginTop: 20,
            }}
          >
            {meal.description}
          </Text>

          <SectionHeading title="Ingredients" />
          <RecipeIngredientList ingredients={meal.ingredients} />

          <SectionHeading title="Method" />
          <RecipeStepList steps={meal.steps} />

          <View style={{ height: 8 }} />
        </ScrollView>
      </View>
    </>
  );
}
