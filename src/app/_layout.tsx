import { Stack } from "expo-router";

import { ComingSoonProvider } from "@/shared/components/ComingSoonToast";

export default function RootLayout() {
  return (
    <ComingSoonProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </ComingSoonProvider>
  );
}
