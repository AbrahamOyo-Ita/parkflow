import * as SecureStore from "expo-secure-store";
import { createApiClient } from "@parkflow/api-client";

const KEY = "access";
export async function getToken() {
  try {
    return await SecureStore.getItemAsync(KEY);
  } catch {
    return null;
  }
}
export async function setToken(token: string) {
  await SecureStore.setItemAsync(KEY, token);
}
export const api = createApiClient(process.env.EXPO_PUBLIC_API_URL ?? "http://127.0.0.1:43120", {
  getAccessToken: getToken,
});
