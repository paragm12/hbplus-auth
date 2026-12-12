import { Image, StyleSheet, Text, View } from 'react-native';

import { colors } from '@/theme';

export function Avatar({ uri, name, size = 36 }: { uri?: string | null; name?: string | null; size?: number }) {
  const initials = (name || '?')
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const dim = { width: size, height: size, borderRadius: size / 2 };
  if (uri) return <Image source={{ uri }} style={[styles.base, dim]} accessibilityIgnoresInvertColors />;
  return (
    <View style={[styles.base, styles.fallback, dim]}>
      <Text style={[styles.initials, { fontSize: size * 0.38 }]}>{initials}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { backgroundColor: colors.border },
  fallback: { backgroundColor: colors.brandSoft, alignItems: 'center', justifyContent: 'center' },
  initials: { color: colors.brand, fontWeight: '700' },
});
