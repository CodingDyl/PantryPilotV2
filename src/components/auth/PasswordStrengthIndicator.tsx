import { View, Text } from 'react-native';
import Icon from '@/components/shared/Icon';
import { colors, fonts } from '@/constants/Theme';
import type { PasswordStrengthIndicatorProps, PasswordRule } from './PasswordStrengthIndicator.types';

export const PASSWORD_RULES: PasswordRule[] = [
  { label: 'At least 8 characters', test: (pw) => pw.length >= 8 },
  { label: 'Uppercase letter (A–Z)', test: (pw) => /[A-Z]/.test(pw) },
  { label: 'Lowercase letter (a–z)', test: (pw) => /[a-z]/.test(pw) },
  { label: 'Number (0–9)', test: (pw) => /[0-9]/.test(pw) },
  { label: 'Special character (!@#$%)', test: (pw) => /[^A-Za-z0-9]/.test(pw) },
];

const STRENGTH_LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong', 'Very strong'];
const STRENGTH_COLORS = [
  colors.borderStrong,
  colors.danger,
  colors.accent,
  '#8FAE82',
  colors.green,
  colors.green,
];

export function getPasswordStrength(password: string): number {
  return PASSWORD_RULES.filter((r) => r.test(password)).length;
}

export default function PasswordStrengthIndicator({ password }: PasswordStrengthIndicatorProps) {
  const strength = getPasswordStrength(password);
  const hasInput = password.length > 0;
  const strengthColor = hasInput ? STRENGTH_COLORS[strength] ?? colors.green : STRENGTH_COLORS[0];
  const strengthLabel = hasInput ? STRENGTH_LABELS[strength] ?? '' : '';

  return (
    <View style={{ marginBottom: 16 }}>
      {/* Segmented strength bar */}
      <View style={{ flexDirection: 'row', gap: 4, marginBottom: 8 }}>
        {PASSWORD_RULES.map((_, i) => (
          <View
            key={i}
            style={{
              flex: 1,
              height: 4,
              borderRadius: 2,
              backgroundColor: hasInput && i < strength ? strengthColor : colors.border,
            }}
          />
        ))}
      </View>

      {/* Strength label */}
      {hasInput && (
        <Text
          style={{
            fontFamily: fonts.medium,
            fontSize: 12,
            color: strengthColor,
            marginBottom: 10,
            textAlign: 'right',
          }}
        >
          {strengthLabel}
        </Text>
      )}

      {/* Requirements checklist */}
      <View style={{ gap: 7 }}>
        {PASSWORD_RULES.map((rule) => {
          const met = rule.test(password);
          const textColor = !hasInput ? colors.muted : met ? colors.green : colors.danger;

          return (
            <View key={rule.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
              <View
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 9,
                  backgroundColor: !hasInput ? colors.sand : met ? colors.green : colors.dangerTint,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {hasInput && (
                  <Icon
                    name={met ? 'check' : 'x'}
                    color={met ? colors.onDark : colors.danger}
                    size={11}
                    strokeWidth={2.6}
                  />
                )}
              </View>
              <Text style={{ fontFamily: fonts.body, fontSize: 13, color: textColor }}>{rule.label}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}
