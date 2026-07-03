import { View, Text } from 'react-native';
import { format, parseISO, isValid } from 'date-fns';
import { colors, fonts, radius, shadow } from '@/constants/Theme';
import type { ProfileHeaderCardProps } from './ProfileHeaderCard.types';

function firstInitial(name: string, email: string): string {
  const source = name.trim() || email.trim();
  return (source[0] ?? '?').toUpperCase();
}

function memberSinceLabel(memberSinceISO: string): string | null {
  if (!memberSinceISO) return null;
  const parsed = parseISO(memberSinceISO);
  if (!isValid(parsed)) return null;
  return `Member since ${format(parsed, 'MMM yyyy')}`;
}

export default function ProfileHeaderCard({ name, email, memberSinceISO }: ProfileHeaderCardProps) {
  const memberSince = memberSinceLabel(memberSinceISO);

  return (
    <View
      accessible
      accessibilityRole="summary"
      accessibilityLabel={`Signed in as ${name || email}${memberSince ? `, ${memberSince}` : ''}`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        backgroundColor: colors.ivory,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        padding: 20,
        ...shadow.md,
      }}
    >
      {/* Avatar with accent ring */}
      <View
        style={{
          width: 70,
          height: 70,
          borderRadius: radius.pill,
          padding: 3,
          backgroundColor: colors.accentTint,
          flexShrink: 0,
        }}
      >
        <View
          style={{
            flex: 1,
            borderRadius: radius.pill,
            backgroundColor: colors.green,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={{ fontFamily: fonts.heading, fontSize: 26, color: colors.onDark }}>
            {firstInitial(name, email)}
          </Text>
        </View>
      </View>

      <View style={{ flex: 1, gap: 2 }}>
        {name.trim() ? (
          <Text
            style={{ fontFamily: fonts.heading, fontSize: 19, color: colors.ink, lineHeight: 25 }}
            numberOfLines={1}
          >
            {name}
          </Text>
        ) : null}
        <Text
          style={{ fontFamily: fonts.body, fontSize: 14, color: colors.muted }}
          numberOfLines={1}
        >
          {email}
        </Text>
        {memberSince ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 5 }}>
            <View
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: colors.accent,
              }}
            />
            <Text style={{ fontFamily: fonts.medium, fontSize: 12, color: colors.faint }}>
              {memberSince}
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}
