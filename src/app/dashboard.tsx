import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/AppHeader';
import { Avatar } from '@/components/Avatar';
import { Card } from '@/components/Card';
import { RoleBadge } from '@/components/RoleBadge';
import { ALLOWED_DOMAIN } from '@/config/auth';
import { useAuth } from '@/context/AuthContext';
import { colors, font, radius, space } from '@/theme';

function formatDate(ts: { toDate: () => Date } | null | undefined) {
  if (!ts) return '—';
  return ts.toDate().toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export default function DashboardScreen() {
  const { user, profile, isAdmin } = useAuth();
  const { width } = useWindowDimensions();
  const columns = width >= 900 ? 3 : width >= 600 ? 2 : 1;
  const firstName = user?.displayName?.split(' ')[0] ?? 'there';

  const stats = [
    { label: 'ACCOUNT STATUS', value: 'Active', hint: 'Signed in with Google' },
    { label: 'DOMAIN', value: `@${ALLOWED_DOMAIN}`, hint: 'Verified organisation email' },
    { label: 'ACCESS LEVEL', value: isAdmin ? 'Administrator' : 'Team member', hint: 'Assigned in the user directory' },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.container}>
          <Text style={font.label}>DASHBOARD</Text>
          <Text style={[font.h1, { marginTop: space.xs }]}>Hello, {firstName} 👋</Text>
          <Text style={[font.body, { marginTop: space.xs }]}>You&apos;re signed in to the HB+ workspace.</Text>

          <Card style={{ marginTop: space.xl }}>
            <View style={styles.profileRow}>
              <Avatar uri={user?.photoURL} name={user?.displayName} size={64} />
              <View style={{ flex: 1, minWidth: 0 }}>
                <View style={styles.nameRow}>
                  <Text style={font.h2} numberOfLines={1}>
                    {user?.displayName ?? 'HB+ member'}
                  </Text>
                  {profile ? <RoleBadge role={profile.role} /> : null}
                </View>
                <Text style={[font.body, { marginTop: 2 }]} numberOfLines={1}>
                  {user?.email}
                </Text>
              </View>
            </View>
            <View style={styles.metaRow}>
              <Meta label="Member since" value={formatDate(profile?.createdAt)} />
              <Meta label="Last login" value={formatDate(profile?.lastLoginAt)} />
              <Meta label="User ID" value={user?.uid ? `${user.uid.slice(0, 10)}…` : '—'} />
            </View>
          </Card>

          <View style={[styles.grid, { marginHorizontal: -space.sm }]}>
            {stats.map((s) => (
              <View key={s.label} style={{ width: `${100 / columns}%`, padding: space.sm }}>
                <Card style={{ height: '100%' }}>
                  <Text style={font.label}>{s.label}</Text>
                  <Text style={[font.h2, { marginTop: space.sm }]}>{s.value}</Text>
                  <Text style={[font.small, { marginTop: space.xs }]}>{s.hint}</Text>
                </Card>
              </View>
            ))}
          </View>

          {isAdmin ? (
            <Card style={[styles.adminCard, { marginTop: space.lg }]}>
              <View style={{ flex: 1, minWidth: 220 }}>
                <Text style={[font.h3, { color: colors.admin }]}>Admin tools</Text>
                <Text style={[font.small, { marginTop: space.xs }]}>
                  View every member of the workspace and manage their roles.
                </Text>
              </View>
              <Pressable style={styles.adminButton} onPress={() => router.navigate('/admin')} accessibilityRole="button">
                <Text style={styles.adminButtonText}>Manage users</Text>
              </Pressable>
            </Card>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.meta}>
      <Text style={font.label}>{label.toUpperCase()}</Text>
      <Text style={[font.small, { color: colors.ink, marginTop: 2 }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { paddingVertical: space.xxl, paddingHorizontal: space.xl },
  container: { width: '100%', maxWidth: 1072, alignSelf: 'center' },
  profileRow: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, flexWrap: 'wrap' },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.xl,
    marginTop: space.xl,
    paddingTop: space.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  meta: { minWidth: 140 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: space.md },
  adminCard: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: space.lg,
    backgroundColor: colors.adminSoft,
    borderColor: '#E9D5FF',
  },
  adminButton: {
    backgroundColor: colors.admin,
    paddingHorizontal: space.xl,
    height: 40,
    borderRadius: radius.sm,
    justifyContent: 'center',
  },
  adminButtonText: { color: '#fff', fontWeight: '600' },
});
