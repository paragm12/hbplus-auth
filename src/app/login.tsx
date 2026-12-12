import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ErrorBanner } from '@/components/ErrorBanner';
import { GoogleButton } from '@/components/GoogleButton';
import { Logo } from '@/components/Logo';
import { ALLOWED_DOMAIN, HOSTED_DOMAIN_HINT } from '@/config/auth';
import { useAuth } from '@/context/AuthContext';
import { colors, font, radius, shadow, space } from '@/theme';

const FEATURES = [
  'Single sign-on with your Google Workspace account',
  `Access limited to @${ALLOWED_DOMAIN} members`,
  'Role-based access for admins and team members',
];

export default function LoginScreen() {
  const { signInWithGoogle, signingIn, canSignIn, error, clearError, configured } = useAuth();
  const { width } = useWindowDimensions();
  const wide = width >= 900;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={[styles.root, wide && styles.rootWide]}>
        {wide ? (
          <View style={styles.brandPanel}>
            <View style={styles.brandRow}>
              <Logo size={40} inverted />
              <Text style={styles.brandName}>HB+ Workspace</Text>
            </View>
            <View>
              <Text style={styles.heroTitle}>Your team&apos;s home for{'\n'}everything HB+.</Text>
              <View style={{ gap: space.md, marginTop: space.xl }}>
                {FEATURES.map((f) => (
                  <View key={f} style={styles.featureRow}>
                    <View style={styles.featureDot} />
                    <Text style={styles.featureText}>{f}</Text>
                  </View>
                ))}
              </View>
            </View>
            <Text style={styles.brandFoot}>© {new Date().getFullYear()} HB+</Text>
          </View>
        ) : null}

        <ScrollView contentContainerStyle={styles.formWrap} keyboardShouldPersistTaps="handled">
          <View style={[styles.card, !wide && styles.cardMobile]}>
            {!wide ? <Logo size={48} /> : null}
            <Text style={[font.h1, { marginTop: wide ? 0 : space.xl }]}>Welcome back</Text>
            <Text style={[font.body, { marginTop: space.sm }]}>
              Sign in with your <Text style={styles.domain}>@{ALLOWED_DOMAIN}</Text> Google account to continue.
            </Text>

            <View style={{ marginTop: space.xxl, gap: space.lg }}>
              {!configured ? (
                <ErrorBanner message="Firebase is not configured. Copy .env.example to .env and add your project keys." />
              ) : null}
              {error ? <ErrorBanner message={error} onDismiss={clearError} /> : null}
              <GoogleButton onPress={signInWithGoogle} loading={signingIn} disabled={!canSignIn} />
            </View>

            <View style={styles.divider} />
            <Text style={[font.small, { textAlign: 'center' }]}>
              Only accounts ending in @{ALLOWED_DOMAIN} can access this workspace.
              {HOSTED_DOMAIN_HINT ? '\nPersonal Gmail accounts will be rejected.' : ''}
            </Text>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  root: { flex: 1 },
  rootWide: { flexDirection: 'row' },
  brandPanel: {
    flex: 1,
    maxWidth: 560,
    backgroundColor: colors.brand,
    padding: space.xxxl,
    justifyContent: 'space-between',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  brandName: { color: '#fff', fontSize: 18, fontWeight: '700' },
  heroTitle: { color: '#fff', fontSize: 36, lineHeight: 44, fontWeight: '700', letterSpacing: -0.5 },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  featureDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#7EE2B8' },
  featureText: { color: '#D7F2E6', fontSize: 15 },
  brandFoot: { color: '#A7DCC6', fontSize: 13 },
  formWrap: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: space.xl },
  card: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: space.xxl + 8,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow,
  },
  cardMobile: { padding: space.xl + 4 },
  domain: { color: colors.brand, fontWeight: '600' },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: space.xl },
});
