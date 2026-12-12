import { Redirect } from 'expo-router';

// "/" is protected by the root layout; signed-in users land on the dashboard.
export default function Index() {
  return <Redirect href="/dashboard" />;
}
