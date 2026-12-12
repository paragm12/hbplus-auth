import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Logo } from '@/components/Logo';
import { useAuth } from '@/context/AuthContext';
import { colors, radius, space } from '@/theme';

export function AppHeader() {
  const { user, isAdmin, signOut } = useAuth();
  const { width } = useWindowDimensions();
  const compact = width < 640;
  const [leaving, setLeaving] = useState(false);

  const onLogout = async () => {
    setLeaving(true);
    try {
      await signOut();
    } finally {
      setLeaving(false);
    }
  };

  return (
    <View style={styles.bar}>
      <View style={styles.inner}>
        <Pressable style={styles.brand} onPress={() => router.navigate('/dashboard')} accessibilityRole="link">
          <Logo size={32} />
          {!compact ? <Text style={styles.brandText}>HB+ Workspace</Text> : null}
        </Pressable>

        <View style={styles.right}>
          {isAdmin ? (
            <Pressable onPress={() => router.navigate('/admin')} style={styles.navLink} accessibilityRole="link">
              <Text style={styles.navLinkText}>Admin</Text>
            </Pressable>
          ) : null}
          <Avatar uri={user?.photoURL} name={user?.displayName} size={32} />
          <Pressable
            onPress={onLogout}
            disabled={leaving}
            accessibilityRole="button"
            accessibilityLabel="Logout"
            style={({ pressed }) => [styles.logout, pressed && { opacity: 0.8 }]}
          >
            {leaving ? <ActivityIndicator size="small" color={colors.ink} /> : <Text style={styles.logoutText}>Logout</Text>}
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.surface, borderBottomWidth: 1, borderBottomColor: colors.border },
  inner: {
    width: '100%',
    maxWidth: 1120,
    alignSelf: 'center',
    height: 64,
    paddingHorizontal: space.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  brandText: { fontSize: 16, fontWeight: '700', color: colors.ink },
  right: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  navLink: { paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: radius.sm },
  navLinkText: { color: colors.admin, fontWeight: '600', fontSize: 14 },
  logout: {
    minWidth: 76,
    height: 36,
    paddingHorizontal: space.lg,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: { color: colors.ink, fontWeight: '600', fontSize: 14 },
});
