import { useQuery } from "@tanstack/react-query";
import { Link, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import { api } from "../../lib/api";

export default function Facility() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useQuery({
    queryKey: ["facility", id],
    queryFn: () => api.facility(id) as Promise<{ name: string; address: string; available: number; capacity: number; description: string }>,
  });
  if (!data) return <Text>Loading…</Text>;
  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: "#f4efe6" }}>
      <Text style={{ fontSize: 24, fontWeight: "700" }}>{data.name}</Text>
      <Text>{data.address}</Text>
      <Text style={{ marginTop: 8 }}>{data.available}/{data.capacity} available</Text>
      <Text style={{ marginTop: 8 }}>{data.description}</Text>
      <Link href={`/book/${id}`} style={{ marginTop: 16, backgroundColor: "#0e3a45", color: "white", padding: 12, textAlign: "center", borderRadius: 10, overflow: "hidden" }}>
        Reserve parking
      </Link>
    </View>
  );
}
