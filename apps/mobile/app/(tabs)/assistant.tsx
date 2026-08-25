import { useQuery } from "@tanstack/react-query";
import { Link } from "expo-router";
import { Text, View } from "react-native";
import { api } from "../../lib/api";

export default function Assistant() {
  const { data } = useQuery({
    queryKey: ["recs"],
    queryFn: () => api.recommendations(41.0369, 28.985) as Promise<{ id: string; name: string; explanation: string }[]>,
  });
  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: "#f4efe6" }}>
      <Text style={{ marginBottom: 12, color: "#5c6b70" }}>Transparent scoring: distance, availability, price, forecast, amenities.</Text>
      {data?.map((r) => (
        <Link key={r.id} href={`/parking/${r.id}`} style={{ backgroundColor: "white", padding: 14, borderRadius: 14, marginBottom: 8 }}>
          <Text style={{ fontWeight: "700" }}>{r.name}</Text>
          <Text>{r.explanation}</Text>
        </Link>
      ))}
    </View>
  );
}
