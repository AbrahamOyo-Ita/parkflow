import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { useState } from "react";

export default function Root() {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <Stack screenOptions={{ headerTintColor: "#0e3a45" }}>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ title: "Sign in" }} />
        <Stack.Screen name="parking/[id]" options={{ title: "Facility" }} />
        <Stack.Screen name="book/[id]" options={{ title: "Reserve" }} />
        <Stack.Screen name="booking/[id]" options={{ title: "Booking" }} />
      </Stack>
    </QueryClientProvider>
  );
}
