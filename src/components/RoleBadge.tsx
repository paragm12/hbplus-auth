import { StyleSheet, Text, View } from 'react-native';

import type { Role } from '@/config/auth';
import { colors, radius } from '@/theme';

export function RoleBadge({ role }: { role: Role }) {
  const admin = role === 'admin';
  return (
    <View style={[styles.badge, { backgroundColor: admin ? colors.adminSoft : colors.brandSoft }]}>
      <Text style={[styles.text, { color: admin ? colors.admin : colors.brand }]}>{admin ? 'Admin' : 'User'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill, alignSelf: 'flex-start' },
  text: { fontSize: 12, fontWeight: '700', letterSpacing: 0.3 },
});
