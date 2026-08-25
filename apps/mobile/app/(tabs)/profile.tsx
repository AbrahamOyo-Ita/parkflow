import { Text, View } from "react-native";

export default function Profile() {
  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: "#f4efe6" }}>
      <Text style={{ fontSize: 22, fontWeight: "700" }}>Emre Yılmaz</Text>
      <Text>driver@smartparking.demo</Text>
      <Text style={{ marginTop: 12 }}>Vehicles, language, and receipts are managed in the driver web app for this POC slice. Mobile uses SecureStore for tokens.</Text>
    </View>
  );
}
