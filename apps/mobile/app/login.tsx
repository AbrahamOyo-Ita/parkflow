import { useState } from "react";
import { Alert, Pressable, Text, TextInput, View } from "react-native";
import { api, setTokens } from "../lib/api";
import { useRouter } from "expo-router";

export default function Login() {
  const [email, setEmail] = useState("driver@smartparking.demo");
  const [password, setPassword] = useState("ParkFlow!2026");
  const router = useRouter();
  return (
    <View style={{ flex: 1, padding: 24, backgroundColor: "#f4efe6", justifyContent: "center" }}>
      <Text style={{ fontSize: 32, fontWeight: "700", color: "#0e3a45" }}>ParkFlow</Text>
      <Text style={{ marginTop: 8, color: "#5c6b70" }}>Reserve Istanbul parking before you arrive.</Text>
      <TextInput accessibilityLabel="Email" value={email} onChangeText={setEmail} autoCapitalize="none" style={field} />
      <TextInput accessibilityLabel="Password" value={password} onChangeText={setPassword} secureTextEntry style={field} />
      <Pressable
        onPress={async () => {
          try {
            const r = await api.login(email, password);
            await setTokens(r.accessToken, r.refreshToken);
            router.replace("/(tabs)/explore");
          } catch (e) {
            Alert.alert("Sign in failed", e instanceof Error ? e.message : "Error");
          }
        }}
        style={{ backgroundColor: "#0e3a45", padding: 14, borderRadius: 12, marginTop: 12 }}
      >
        <Text style={{ color: "white", textAlign: "center", fontWeight: "700" }}>Sign in</Text>
      </Pressable>
    </View>
  );
}

const field = { borderWidth: 1, borderColor: "#e4ddd0", backgroundColor: "white", padding: 12, borderRadius: 10, marginTop: 12 };
