import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/AppHeader';
import { Avatar } from '@/components/Avatar';
import { Card } from '@/components/Card';
import { ErrorBanner } from '@/components/ErrorBanner';
import { RoleBadge } from '@/components/RoleBadge';
import type { Role } from '@/config/auth';
import { useAuth } from '@/context/AuthContext';
import { listUsers, setUserRole, type UserProfile } from '@/services/userService';
import { colors, font, radius, space } from '@/theme';

/** Admin-only screen (guarded in the root layout and by Firestore rules). */
export default function AdminScreen() {
  const { user } = useAuth();
  const [users, setUsers] = useState<UserProfile[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyUid, setBusyUid] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    listUsers()
      .then((list) => active && setUsers(list))
      .catch(() => {
        if (!active) return;
        setError('Could not load users. Check that your account has the admin role.');
        setUsers([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleRole = async (target: UserProfile) => {
    const next: Role = target.role === 'admin' ? 'user' : 'admin';
    setBusyUid(target.uid);
    try {
      await setUserRole(target.uid, next);
      setUsers((prev) => prev?.map((u) => (u.uid === target.uid ? { ...u, role: next } : u)) ?? null);
    } catch {
      setError('Could not update the role. Please try again.');
    } finally {
      setBusyUid(null);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.container}>
          <Text style={font.label}>ADMIN</Text>
          <Text style={[font.h1, { marginTop: space.xs }]}>User directory</Text>
          <Text style={[font.body, { marginTop: space.xs }]}>
            Everyone who has signed in. Promote or demote members between Admin and User.
          </Text>

          {error ? (
            <View style={{ marginTop: space.lg }}>
              <ErrorBanner message={error} onDismiss={() => setError(null)} />
            </View>
          ) : null}

          <Card style={{ marginTop: space.xl, padding: 0, overflow: 'hidden' }}>
            {users === null ? (
              <ActivityIndicator color={colors.brand} style={{ padding: space.xxl }} />
            ) : users.length === 0 ? (
              <Text style={[font.body, { padding: space.xl }]}>No users yet.</Text>
            ) : (
              users.map((u, i) => {
                const isSelf = u.uid === user?.uid;
                return (
                  <View key={u.uid} style={[styles.row, i > 0 && styles.rowBorder]}>
                    <Avatar uri={u.photoURL} name={u.displayName} size={40} />
                    <View style={{ flex: 1, minWidth: 160 }}>
                      <Text style={font.h3} numberOfLines={1}>
                        {u.displayName ?? u.email} {isSelf ? <Text style={font.small}>(you)</Text> : null}
                      </Text>
                      <Text style={font.small} numberOfLines={1}>
                        {u.email}
                      </Text>
                    </View>
                    <RoleBadge role={u.role} />
                    <Pressable
                      onPress={() => toggleRole(u)}
                      disabled={isSelf || busyUid === u.uid}
                      style={[styles.action, (isSelf || busyUid === u.uid) && { opacity: 0.4 }]}
                      accessibilityRole="button"
                      accessibilityLabel={u.role === 'admin' ? `Make ${u.email} a user` : `Make ${u.email} an admin`}
                    >
                      {busyUid === u.uid ? (
                        <ActivityIndicator size="small" color={colors.ink} />
                      ) : (
                        <Text style={styles.actionText}>{u.role === 'admin' ? 'Make user' : 'Make admin'}</Text>
                      )}
                    </Pressable>
                  </View>
                );
              })
            )}
          </Card>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { paddingVertical: space.xxl, paddingHorizontal: space.xl },
  container: { width: '100%', maxWidth: 1072, alignSelf: 'center' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: space.md,
    paddingHorizontal: space.xl,
    paddingVertical: space.lg,
  },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  action: {
    minWidth: 104,
    height: 34,
    paddingHorizontal: space.md,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionText: { fontSize: 13, fontWeight: '600', color: colors.ink },
});
