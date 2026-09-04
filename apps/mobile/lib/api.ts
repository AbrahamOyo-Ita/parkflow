import * as SecureStore from "expo-secure-store";
import { createApiClient } from "@parkflow/api-client";

declare const process: { env: Record<string, string | undefined> };

const ACCESS_KEY = "access";
const REFRESH_KEY = "refresh";
export async function getToken() {
  try {
    return await SecureStore.getItemAsync(ACCESS_KEY);
  } catch {
    return null;
  }
}
export async function setToken(token: string) {
  await SecureStore.setItemAsync(ACCESS_KEY, token);
}
export async function getRefreshToken() {
  try {
    return await SecureStore.getItemAsync(REFRESH_KEY);
  } catch {
    return null;
  }
}
export async function setTokens(accessToken: string, refreshToken: string) {
  await Promise.all([SecureStore.setItemAsync(ACCESS_KEY, accessToken), SecureStore.setItemAsync(REFRESH_KEY, refreshToken)]);
}
export async function clearTokens() {
  await Promise.all([SecureStore.deleteItemAsync(ACCESS_KEY), SecureStore.deleteItemAsync(REFRESH_KEY)]);
}
export const api = createApiClient(process.env.EXPO_PUBLIC_API_URL ?? "http://127.0.0.1:43120", {
  getAccessToken: getToken,
  getRefreshToken,
  setTokens,
  clearTokens,
});
