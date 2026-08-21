import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BorderRadius, Palette, Spacing } from '@/constants/theme';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in AstraYoga Component Tree:', error, errorInfo);
  }

  private handleRestart = () => {
    this.setState({ hasError: false, error: null });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={styles.container}>
          <View style={styles.card}>
            <View style={styles.iconCircle}>
              <Ionicons name="flower" size={36} color={Palette.earthyTerracotta} />
            </View>

            <Text style={styles.title}>Namaste 🙏</Text>
            <Text style={styles.subtitle}>
              Something went wrong, but your practice stays undisturbed. Tap below to reload the app.
            </Text>

            {this.state.error?.message && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{this.state.error.message}</Text>
              </View>
            )}

            <Pressable style={styles.reloadBtn} onPress={this.handleRestart}>
              <Ionicons name="refresh-outline" size={18} color={Palette.pureWhite} />
              <Text style={styles.reloadText}>Reload AstraYoga</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Palette.warmIvory,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.four,
  },
  card: {
    backgroundColor: Palette.pureWhite,
    borderRadius: BorderRadius.xl,
    padding: Spacing.five,
    alignItems: 'center',
    gap: Spacing.three,
    maxWidth: 340,
    borderWidth: 1,
    borderColor: Palette.borderSand,
  },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Palette.terracottaLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: Palette.deepCharcoal,
  },
  subtitle: {
    fontSize: 13,
    color: Palette.charcoalMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
  errorBox: {
    backgroundColor: Palette.softBeige,
    padding: Spacing.two,
    borderRadius: BorderRadius.md,
    width: '100%',
  },
  errorText: {
    fontSize: 11,
    fontFamily: 'Platform-Default',
    color: Palette.deepCharcoal,
  },
  reloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Palette.mutedSage,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two + 2,
    borderRadius: BorderRadius.full,
    marginTop: Spacing.one,
  },
  reloadText: {
    fontSize: 14,
    fontWeight: '700',
    color: Palette.pureWhite,
  },
});
