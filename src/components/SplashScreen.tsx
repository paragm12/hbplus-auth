import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { Logo } from '@/components/Logo';
import { colors, space } from '@/theme';

export function SplashScreen({ label = 'Checking your session…' }: { label?: string }) {
  return (
    <View style={styles.root} accessibilityLabel={label}>
      <Logo size={56} />
      <ActivityIndicator color={colors.brand} style={{ marginTop: space.xl }} />
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg },
  label: { marginTop: space.md, color: colors.inkSoft, fontSize: 14 },
});
