import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from '@/components/shared/Icon';
import { colors, fonts, radius } from '@/constants/Theme';

export default function NotFoundScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 32,
        backgroundColor: colors.cream,
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
      }}
    >
      <View
        style={{
          width: 72,
          height: 72,
          borderRadius: radius.pill,
          backgroundColor: colors.greenTint,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 20,
        }}
      >
        <Icon name="alert" color={colors.green} size={34} strokeWidth={1.8} />
      </View>
      <Text style={{ fontFamily: fonts.heading, fontSize: 22, color: colors.ink, marginBottom: 8, textAlign: 'center' }}>
        Page not found
      </Text>
      <Text style={{ fontFamily: fonts.body, fontSize: 15, color: colors.muted, textAlign: 'center', marginBottom: 28, lineHeight: 22 }}>
        The screen you're looking for doesn't exist.
      </Text>
      <Pressable
        onPress={() => router.replace('/(tabs)/')}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          paddingHorizontal: 28,
          paddingVertical: 14,
          borderRadius: radius.md,
          backgroundColor: pressed ? colors.greenDark : colors.green,
        })}
      >
        <Icon name="arrow-left" color={colors.onDark} size={17} />
        <Text style={{ fontFamily: fonts.medium, color: colors.onDark, fontSize: 15 }}>Back to my week</Text>
      </Pressable>
    </View>
  );
}
