import { useState } from 'react';
import { View, Text, TextInput, Pressable } from 'react-native';
import Icon from '@/components/shared/Icon';
import { colors, fonts, radius } from '@/constants/Theme';
import type { AuthInputFieldProps } from './AuthInputField.types';

export default function AuthInputField({
  label,
  value,
  onChangeText,
  placeholder,
  isPassword = false,
  errorMessage,
  autoCapitalize = 'none',
}: AuthInputFieldProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const borderColor = errorMessage ? colors.danger : isFocused ? colors.green : colors.border;

  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ fontFamily: fonts.medium, fontSize: 13.5, color: colors.ink, marginBottom: 7 }}>
        {label}
      </Text>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          borderRadius: radius.md,
          paddingHorizontal: 15,
          backgroundColor: colors.ivory,
          borderWidth: 1.5,
          borderColor,
          height: 54,
        }}
      >
        <TextInput
          style={{ flex: 1, fontFamily: fonts.body, fontSize: 15, color: colors.ink }}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.faint}
          secureTextEntry={isPassword && !showPassword}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          keyboardType={label.toLowerCase().includes('email') ? 'email-address' : 'default'}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />
        {isPassword && (
          <Pressable
            onPress={() => setShowPassword(!showPassword)}
            hitSlop={10}
            style={{ paddingLeft: 10 }}
            accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
          >
            <Icon name={showPassword ? 'eye-off' : 'eye'} color={colors.muted} size={19} strokeWidth={1.8} />
          </Pressable>
        )}
      </View>
      {errorMessage && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 6 }}>
          <Icon name="alert" color={colors.danger} size={13} strokeWidth={2.2} />
          <Text style={{ fontFamily: fonts.body, fontSize: 12.5, color: colors.danger }}>{errorMessage}</Text>
        </View>
      )}
    </View>
  );
}
