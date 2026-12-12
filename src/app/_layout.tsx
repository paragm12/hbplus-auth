import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { SplashScreen } from '@/components/SplashScreen';
import { AuthProvider, useAuth } from '@/context/AuthContext';

/**
 * Route protection lives here, in one place:
 *  - "login" is only reachable while signed out.
 *  - "dashboard" (and "index") only while signed in with an allowed-domain account.
 *  - "admin" only for users whose Firestore role is "admin".
 * Typing a protected URL directly redirects instead of rendering the screen.
 * While the persisted session is being restored we render a splash instead of
 * the navigator, so a page refresh never flashes the login screen or leaks
 * protected content.
 */
function RootNavigator() {
  const { status, isAdmin } = useAuth();

  if (status === 'loading') return <SplashScreen />;

  const signedIn = status === 'signedIn';

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="login" options={{ title: 'Login · HB+' }} />
      </Stack.Protected>

      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="index" options={{ title: 'Dashboard · HB+' }} />
        <Stack.Screen name="dashboard" options={{ title: 'Dashboard · HB+' }} />
        <Stack.Protected guard={isAdmin}>
          <Stack.Screen name="admin" options={{ title: 'Admin · HB+' }} />
        </Stack.Protected>
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
