import { StyleSheet, Text, View } from 'react-native';

import { colors, radius } from '@/theme';

export function Logo({ size = 40, inverted = false }: { size?: number; inverted?: boolean }) {
  return (
    <View
      style={[
        styles.mark,
        { width: size, height: size, borderRadius: size * 0.28 },
        inverted && { backgroundColor: '#fff' },
      ]}
    >
      <Text style={[styles.text, { fontSize: size * 0.36 }, inverted && { color: colors.brand }]}>HB+</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  mark: { backgroundColor: colors.brand, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md },
  text: { color: '#fff', fontWeight: '800', letterSpacing: -0.5 },
});
