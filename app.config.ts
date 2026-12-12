import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * Extends app.json. The Google Sign-In config plugin needs the iOS URL scheme,
 * which is the iOS OAuth client ID reversed:
 *   123-abc.apps.googleusercontent.com  ->  com.googleusercontent.apps.123-abc
 * Android needs no plugin options (it uses the Web client ID + SHA-1 registered in Google Cloud).
 */
export default ({ config }: ConfigContext): ExpoConfig => {
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
  const iosUrlScheme = iosClientId
    ? `com.googleusercontent.apps.${iosClientId.replace('.apps.googleusercontent.com', '')}`
    : undefined;

  return {
    ...config,
    name: config.name ?? 'HB+ Workspace',
    slug: config.slug ?? 'hbplus-auth',
    plugins: [
      ...(config.plugins ?? []),
      ...(iosUrlScheme
        ? [['@react-native-google-signin/google-signin', { iosUrlScheme }] as [string, unknown]]
        : []),
    ],
  };
};
