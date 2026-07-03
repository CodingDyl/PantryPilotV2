export interface WeeklyMenuCardProps {
  mealId: string;
  dayOfWeek: string;
  mealName: string;
  description: string;
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  isSwapped: boolean;
  onPress: () => void;
}
