import React from 'react';
import { View, Text, Pressable } from 'react-native';
import { SentryService } from '@/lib/observability/SentryService';
import PantryPilotLogo from './PantryPilotLogo';
import { colors, fonts, radius } from '@/constants/Theme';

interface State {
  hasError: boolean;
}

export class GlobalErrorBoundary extends React.Component<React.PropsWithChildren, State> {
  constructor(props: React.PropsWithChildren) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    SentryService.captureException(error, {
      componentStack: info.componentStack ?? undefined,
    });
  }

  private handleReset = (): void => {
    this.setState({ hasError: false });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.cream,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 32,
        }}
      >
        <View
          style={{
            width: 80,
            height: 80,
            borderRadius: radius.pill,
            backgroundColor: colors.greenTint,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 24,
          }}
        >
          <PantryPilotLogo size={48} color={colors.green} />
        </View>
        <Text
          style={{
            fontFamily: fonts.heading,
            fontSize: 22,
            color: colors.ink,
            textAlign: 'center',
            marginBottom: 10,
          }}
        >
          Something went wrong
        </Text>
        <Text
          style={{
            fontFamily: fonts.body,
            fontSize: 15,
            color: colors.muted,
            textAlign: 'center',
            lineHeight: 22,
            marginBottom: 32,
          }}
        >
          The app hit an unexpected error. Our team has been notified.
        </Text>
        <Pressable
          onPress={this.handleReset}
          style={({ pressed }: { pressed: boolean }) => ({
            backgroundColor: pressed ? colors.greenDark : colors.green,
            borderRadius: radius.md,
            paddingHorizontal: 28,
            paddingVertical: 14,
          })}
        >
          <Text style={{ fontFamily: fonts.medium, color: colors.cream, fontSize: 15 }}>
            Try Again
          </Text>
        </Pressable>
      </View>
    );
  }
}
