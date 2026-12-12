# HB+ Workspace: domain-restricted Google login (React Native + Web)

A cross-platform app built with **Expo (React Native + React Native for Web)**, **Expo Router** and **Firebase** (Auth + Firestore).
One codebase runs on **Android, iOS and the web**. Users sign in with Google, and **only `@hbplus.fit` accounts are let in**. Everyone else sees:

> Access restricted. Please login using your official domain email.

- **Live demo:** `https://<your-site>.netlify.app` _(add your Netlify URL here after deploying)_
- **Pages:** Login (`/login`), Dashboard (`/dashboard`), Admin (`/admin`, admins only)

---

## Features

| Requirement | Where |
| --- | --- |
| Google Sign-In button | `src/components/GoogleButton.tsx` |
| Domain validation logic | `src/utils/domain.ts`, enforced in `src/context/AuthContext.tsx` and `firestore.rules` |
| Protected dashboard | `src/app/dashboard.tsx`, guarded in `src/app/_layout.tsx` |
| Logout | `src/components/AppHeader.tsx` |
| Loading states | Session restore splash, "Signing in…" button state, logout spinner |
| Error handling | `src/utils/errors.ts` + `ErrorBanner` (domain rejection, popup blocked, network, etc.) |
| **Bonus:** Role-based access (Admin / User) | `role` field in Firestore, `/admin` screen, rules |
| **Bonus:** Store user data in a database | `users/{uid}` documents in Firestore (`src/services/userService.ts`) |
| **Bonus:** Protect routes properly | `Stack.Protected` guards + server-side Firestore rules |

## Tech stack

- Expo SDK 58, React Native 0.88, React Native Web, TypeScript
- Expo Router (file-based routes, `Stack.Protected` guards)
- Firebase Authentication (Google provider) + Cloud Firestore
- `@react-native-google-signin/google-signin` (the Expo-recommended library) for native Google sign-in on Android / iOS
- Netlify for web hosting

## Folder structure

```
src/
├── app/                    # Routes (Expo Router): every file is a screen
│   ├── _layout.tsx         # AuthProvider + route guards (the single place routes are protected)
│   ├── index.tsx           # "/"  → redirects to /dashboard
│   ├── login.tsx           # Login page
│   ├── dashboard.tsx       # Protected dashboard
│   └── admin.tsx           # Admin-only user directory / role management
├── components/             # UI building blocks (GoogleButton, AppHeader, Card, ErrorBanner, …)
├── config/
│   ├── auth.ts             # ALLOWED_DOMAIN, error message, Role type
│   └── firebaseConfig.ts   # Firebase + Google client IDs from env vars
├── context/AuthContext.tsx # Auth state machine: session, domain gate, profile, role
├── lib/
│   ├── firebase.ts         # Firebase init for native (AsyncStorage persistence)
│   └── firebase.web.ts     # Firebase init for web (browser persistence)
├── services/
│   ├── googleSignIn.ts     # Native Google Sign-In → Firebase credential
│   ├── googleSignIn.web.ts # Web Google popup → Firebase
│   └── userService.ts      # Firestore user profile + roles
├── utils/
│   ├── domain.ts           # isAllowedEmail()
│   └── errors.ts           # Error code → friendly message
└── theme.ts                # Colours, spacing, typography
firestore.rules             # Server-side domain + role enforcement
netlify.toml                # Build, SPA redirect, security headers
```

Platform-specific files (`*.web.ts`) are picked automatically by Metro, so the web and native builds share all screens and logic. Only the Google popup and the session storage differ.

---

## Setup

### 1. Prerequisites
- Node.js 20+ (22 recommended)
- A Firebase project (free Spark plan is enough)
- For mobile: Android Studio emulator / Xcode simulator

### 2. Install
```bash
git clone <this-repo>
cd hbplus-auth
npm install
cp .env.example .env
```

### 3. Firebase
1. [Firebase console](https://console.firebase.google.com) → **Add project**.
2. **Build → Authentication → Sign-in method → Google → Enable.**
3. **Authentication → Settings → Authorized domains:** add `localhost` (there by default) and your Netlify domain, e.g. `your-site.netlify.app`.
4. **Build → Firestore Database → Create database** (production mode).
5. **Project settings → Your apps → Web app (`</>`)**: register a web app and copy its config into `.env` (`EXPO_PUBLIC_FIREBASE_*`).
6. Deploy the security rules:
   ```bash
   npx firebase-tools login
   npx firebase-tools use --add          # pick your project
   npx firebase-tools deploy --only firestore:rules
   ```
   (Or paste `firestore.rules` into **Firestore → Rules** and publish.)

### 4. Run on the web
```bash
npm run web          # http://localhost:8081
```

### 5. Run on Android / iOS
Native Google sign-in uses OAuth client IDs from Google Cloud (same project as Firebase):

1. [Google Cloud console](https://console.cloud.google.com/apis/credentials) → **Credentials**.
2. Copy the **Web client (auto created by Google Service)** ID into `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`.
3. **Create credentials → OAuth client ID → Android**: package `fit.hbplus.auth` + your debug SHA-1 (`cd android && ./gradlew signingReport`, or `npx eas-cli@latest credentials` for EAS builds). No env var is needed: Google matches the package + SHA-1.
4. **OAuth client ID → iOS**: bundle ID `fit.hbplus.auth`. Put the ID in `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`. `app.config.ts` derives the required iOS URL scheme from it automatically.
5. Build and run a development build. Google Sign-In is a native module, so it doesn't run in Expo Go:
   ```bash
   npx expo run:android
   npx expo run:ios      # macOS only
   ```

### 6. Make yourself an admin
Every new user is created with `role: "user"`, and the rules forbid users from changing their own role. To bootstrap the first admin:
**Firestore → `users` → your document → set `role` to `admin`.** Sign out and back in. You'll now see **Admin** in the header and can promote others from `/admin`.

---

## Authentication flow

```
 ┌──────────────┐  click "Login with Google"
 │  Login page  │─────────────────────────────┐
 └──────────────┘                              ▼
                         Web:    Firebase signInWithPopup(GoogleAuthProvider, hd=hbplus.fit)
                         Native: Google Sign-In SDK (hostedDomain=hbplus.fit)
                                 → Google ID token → signInWithCredential()
                                               │
                                               ▼
                         Firebase onAuthStateChanged(user)   ← also fires on app start / refresh
                                               │
                     ┌─────────────────────────┴──────────────────────────┐
     email verified AND ends with @hbplus.fit?                             │
              │ yes                                              no        ▼
              ▼                                        signOut() immediately
   Firestore users/{uid}: create (role "user")         show "Access restricted. Please login
   or update lastLoginAt; read role                    using your official domain email."
              │                                        (stay on Login)
              ▼
   status = signedIn → route guard opens /dashboard
   (admins also get /admin)
```

1. **Login:** the button runs the platform's Google flow. While it runs, the button shows a spinner and "Signing in…".
2. **Session restore:** on launch or refresh, Firebase restores the session from secure browser storage (IndexedDB) on the web or AsyncStorage on native. A splash screen shows until it's known whether the user is signed in, so protected content never flashes.
3. **Gate:** every session, new or restored, goes through the same domain check in `AuthContext`. Failing it signs the user out at once.
4. **Profile and role:** allowed users get a Firestore profile. The role decides whether `/admin` is reachable.
5. **Logout:** `signOut()` clears the Firebase session. The guards immediately send the user back to `/login`.

## How the domain restriction works

The restriction is applied in **three layers**, so it doesn't rely on the UI alone:

1. **Google account chooser hint (UX):** the `hd=hbplus.fit` parameter asks Google to offer only Workspace accounts from that domain. This is only a hint, because it can be tampered with, so it is never trusted.
2. **Client-side gate (app):** `isAllowedEmail()` in `src/utils/domain.ts` normalises the email, requires exactly one `@`, and compares the **entire** domain after it to `hbplus.fit`. So:
   | Email | Result |
   | --- | --- |
   | `example@hbplus.fit` | ✅ allowed |
   | `Example@HBPLUS.FIT` | ✅ allowed (case-insensitive) |
   | `example@gmail.com` | ❌ rejected |
   | `example@hbplus.fit.evil.com` | ❌ rejected |
   | `example@evilhbplus.fit` | ❌ rejected |
   | `example@sub.hbplus.fit` | ❌ rejected |

   The email must also be **verified** by Google. On failure the Firebase session is signed out at once and the error message is shown.
3. **Server-side gate (Firestore rules):** `firestore.rules` only allows reads and writes when the Firebase ID token says `email_verified == true`, the sign-in provider is `google.com`, and the email matches `^[^@]+@hbplus[.]fit$`. Even with a modified client, a non-domain account gets **no data**. The rules also stop users from giving themselves the `admin` role.

To use a different domain, set `EXPO_PUBLIC_ALLOWED_DOMAIN` and update the regex in `firestore.rules`.

> **Optional hardening:** a Firebase account record is still created for a rejected Google user, though it gets no access. To block account creation entirely, enable [Identity Platform blocking functions](https://firebase.google.com/docs/auth/extend-with-blocking-functions) with a `beforeUserCreated` check. That needs the Blaze plan.

## Security notes

- **Protected routes:** `Stack.Protected` in `src/app/_layout.tsx` removes protected screens from the navigator while signed out. Opening `/dashboard` or `/admin` by URL redirects to `/login`. `/admin` additionally requires `role === "admin"`, and signed-in users are redirected away from `/login`.
- **State management:** a single `AuthContext` state machine (`loading → signedOut | signedIn`) is the only source of truth. Screens never call Firebase auth directly.
- **Token handling:**
  - The app never reads, logs or stores tokens itself. The Firebase SDK keeps the ID token short-lived (1 h), refreshes it automatically, and persists it in IndexedDB on the web or AsyncStorage on native.
  - The Google ID token from the native flow is used once, exchanged for a Firebase credential, and then dropped.
  - Native sign-in uses Google's own SDK (no embedded webviews) and ships **no client secrets**. Only public client IDs are in the app.
  - Logout clears both the Firebase session and the native Google session.
  - `EXPO_PUBLIC_*` values are public identifiers. Access is enforced by Firebase's authorized domains and Firestore rules.
- **Headers:** `netlify.toml` sets `X-Frame-Options: DENY`, `nosniff`, a strict referrer policy, and a COOP that still allows the Google popup.

## Deploy to Netlify

1. Push the repository to GitHub.
2. Netlify → **Add new site → Import from Git** → pick the repo. `netlify.toml` already sets:
   - Build command: `npx expo export --platform web`
   - Publish directory: `dist`
   - SPA fallback `/* → /index.html` (so `/dashboard` can be opened directly)
3. **Site configuration → Environment variables:** add every `EXPO_PUBLIC_*` value from your `.env`.
4. Deploy, then add the Netlify domain to **Firebase → Authentication → Authorized domains**.

Or from the CLI:
```bash
npx expo export --platform web
npx netlify-cli deploy --prod --dir dist
```

## Scripts

| Command | Description |
| --- | --- |
| `npm run web` | Start the web dev server |
| `npm run android` / `npm run ios` | Start the Metro dev server for an emulator / simulator |
| `npm run build:web` | Static web export to `dist/` |
| `npm run typecheck` | TypeScript check |
