import { View, Text, ScrollView, ActivityIndicator, RefreshControl, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useUserAuthSession } from '@/hooks/useUserAuthSession';
import { useCurrentWeekMenu } from '@/hooks/useCurrentWeekMenu';
import { useWeeklyMenuGeneration } from '@/hooks/useWeeklyMenuGeneration';
import WeeklyMenuCard from '@/components/menu/WeeklyMenuCard';
import WeeklyMenuEmptyState from '@/components/menu/WeeklyMenuEmptyState';
import PantryPilotLogo from '@/components/shared/PantryPilotLogo';
import Icon from '@/components/shared/Icon';
import { colors, fonts, radius, shadow } from '@/constants/Theme';

function getWeekRange(): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now);
  monday.setDate(diff);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return `${monday.getDate()} ${months[monday.getMonth()!]!} – ${sunday.getDate()} ${months[sunday.getMonth()!]!}`;
}

function getGreeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useUserAuthSession();
  const { meals, isLoading, error, refetch } = useCurrentWeekMenu(user?.$id);
  const { isGenerating, generateMenu, error: generationError } = useWeeklyMenuGeneration();

  const firstName = user?.name?.trim().split(' ')[0] ?? '';

  const handleGeneratePress = () => {
    if (user) generateMenu(user.$id);
  };

  if (isLoading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.cream }}>
        <ActivityIndicator size="large" color={colors.green} />
      </View>
    );
  }

  if (error) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.cream,
          paddingHorizontal: 32,
        }}
      >
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: radius.pill,
            backgroundColor: colors.dangerTint,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 18,
          }}
        >
          <Icon name="alert" color={colors.danger} size={26} />
        </View>
        <Text style={{ fontFamily: fonts.body, fontSize: 15, color: colors.muted, textAlign: 'center', marginBottom: 24, lineHeight: 22 }}>
          {error}
        </Text>
        <Pressable
          onPress={refetch}
          style={({ pressed }) => ({
            backgroundColor: pressed ? colors.greenDark : colors.green,
            borderRadius: radius.md,
            paddingHorizontal: 28,
            paddingVertical: 14,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
          })}
        >
          <Icon name="swap" color={colors.onDark} size={17} />
          <Text style={{ fontFamily: fonts.medium, color: colors.onDark, fontSize: 15 }}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  if (meals.length === 0) {
    return (
      <WeeklyMenuEmptyState
        onGeneratePress={handleGeneratePress}
        isGenerating={isGenerating}
        generationError={generationError}
      />
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.cream }}>
      {/* Header */}
      <View
        style={{
          backgroundColor: colors.green,
          paddingTop: insets.top + 18,
          paddingBottom: 24,
          paddingHorizontal: 20,
          borderBottomLeftRadius: radius.xl,
          borderBottomRightRadius: radius.xl,
          ...shadow.md,
        }}
      >
        {/* Brand row */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 20 }}>
          <PantryPilotLogo size={24} color={colors.onDark} />
          <Text style={{ fontFamily: fonts.heading, fontSize: 19, color: colors.onDark, letterSpacing: 0.2 }}>
            Pantry Pilot
          </Text>
        </View>

        {/* Greeting */}
        <Text style={{ fontFamily: fonts.body, fontSize: 14, color: colors.onDarkMuted, marginBottom: 3 }}>
          {getGreeting()}{firstName ? `, ${firstName}` : ''}
        </Text>
        <Text style={{ fontFamily: fonts.heading, fontSize: 27, color: colors.onDark, lineHeight: 34, marginBottom: 18 }}>
          This week's dinners
        </Text>

        {/* Week context card */}
        <View
          style={{
            backgroundColor: 'rgba(255,255,255,0.10)',
            borderRadius: radius.md,
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.10)',
            paddingHorizontal: 16,
            paddingVertical: 13,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11 }}>
            <Icon name="calendar" color={colors.onDarkMuted} size={20} />
            <Text style={{ fontFamily: fonts.medium, fontSize: 14, color: colors.onDark }}>
              {getWeekRange()}
            </Text>
          </View>
          <View
            style={{
              backgroundColor: colors.accent,
              borderRadius: radius.pill,
              paddingHorizontal: 12,
              paddingVertical: 5,
            }}
          >
            <Text style={{ fontFamily: fonts.medium, fontSize: 12.5, color: colors.onDark }}>
              {meals.length} dinners
            </Text>
          </View>
        </View>
      </View>

      {/* Scrollable meal list */}
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingTop: 18,
          paddingBottom: insets.bottom + 40,
          gap: 14,
        }}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={colors.green} />
        }
        showsVerticalScrollIndicator={false}
      >
        {meals.map((meal) => (
          <WeeklyMenuCard
            key={meal.$id ?? meal.dayOfWeek}
            mealId={meal.$id ?? ''}
            dayOfWeek={meal.dayOfWeek}
            mealName={meal.mealName}
            description={meal.description}
            prepTimeMinutes={meal.prepTimeMinutes}
            cookTimeMinutes={meal.cookTimeMinutes}
            isSwapped={meal.isSwapped}
            onPress={() => router.push(`/meal/${meal.$id}`)}
          />
        ))}
      </ScrollView>
    </View>
  );
}
