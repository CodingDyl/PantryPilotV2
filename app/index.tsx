import { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator, Pressable } from 'react-native';
import { useAuthStore } from '@/store/useAuthStore';
import PantryPilotLogo from '@/components/shared/PantryPilotLogo';
import { colors, fonts, radius } from '@/constants/Theme';

const SHOW_RETRY_AFTER_MS = 5000;

// This screen shows while session state resolves.
// Routing is handled by useProtectedRoute in _layout.tsx.
export default function IndexScreen() {
  const refreshSession = useAuthStore((s) => s.refreshSession);
  const [showRetry, setShowRetry] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShowRetry(true), SHOW_RETRY_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);

  const handleRetry = async () => {
    setShowRetry(false);
    await refreshSession();
    // Re-arm after retry in case it's still stuck.
    const timer = setTimeout(() => setShowRetry(true), SHOW_RETRY_AFTER_MS);
    return () => clearTimeout(timer);
  };

  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, backgroundColor: colors.cream }}>
      <View style={{ alignItems: 'center', marginBottom: 28 }}>
        <PantryPilotLogo size={60} color={colors.green} />
        <Text style={{ fontFamily: fonts.heading, fontSize: 22, color: colors.green, marginTop: 14 }}>
          Pantry Pilot
        </Text>
      </View>

      <ActivityIndicator size="large" color={colors.green} />

      {showRetry && (
        <View style={{ alignItems: 'center', marginTop: 32 }}>
          <Text style={{ fontFamily: fonts.body, fontSize: 14, color: colors.muted, textAlign: 'center', marginBottom: 16, lineHeight: 20 }}>
            Taking longer than expected.
          </Text>
          <Pressable
            onPress={handleRetry}
            style={({ pressed }) => ({
              backgroundColor: pressed ? colors.greenDark : colors.green,
              paddingVertical: 13,
              paddingHorizontal: 32,
              borderRadius: radius.md,
            })}
          >
            <Text style={{ fontFamily: fonts.medium, fontSize: 15, color: colors.onDark }}>Try Again</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}
