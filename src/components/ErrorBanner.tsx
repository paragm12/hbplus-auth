import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, space } from '@/theme';

export function ErrorBanner({ message, onDismiss }: { message: string; onDismiss?: () => void }) {
  return (
    <View style={styles.banner} accessibilityRole="alert" accessibilityLiveRegion="polite">
      <Text style={styles.icon}>!</Text>
      <Text style={styles.text}>{message}</Text>
      {onDismiss ? (
        <Pressable onPress={onDismiss} accessibilityLabel="Dismiss error" hitSlop={8}>
          <Text style={styles.close}>×</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.md,
    padding: space.md,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
  },
  icon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.danger,
    color: '#fff',
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 13,
    lineHeight: 20,
    overflow: 'hidden',
  },
  text: { flex: 1, color: colors.danger, fontSize: 14, lineHeight: 20 },
  close: { color: colors.danger, fontSize: 20, lineHeight: 20, paddingHorizontal: 2 },
});
