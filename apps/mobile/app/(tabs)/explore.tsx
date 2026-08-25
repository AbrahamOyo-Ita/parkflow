import { useQuery } from "@tanstack/react-query";
import { Link } from "expo-router";
import { useState } from "react";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import { api } from "../../lib/api";

export default function Explore() {
  const [q, setQ] = useState("");
  const { data, error, isLoading } = useQuery({
    queryKey: ["facilities", q],
    queryFn: () => api.facilities(q ? `?q=${encodeURIComponent(q)}` : "") as Promise<{ id: string; name: string; available: number; capacity: number; baseHourlyRate: number; district: string; availabilityStatus: string }[]>,
  });
  return (
    <View style={{ flex: 1, backgroundColor: "#f4efe6", padding: 16 }}>
      <TextInput accessibilityLabel="Search" placeholder="Where are you going?" value={q} onChangeText={setQ} style={{ backgroundColor: "white", padding: 12, borderRadius: 12, marginBottom: 12 }} />
      {isLoading && <Text>Loading facilities…</Text>}
      {error && <Text>Could not refresh live availability. Cached values are not shown as live.</Text>}
      <FlatList
        data={data ?? []}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => (
          <Link href={`/parking/${item.id}`} asChild>
            <Pressable style={{ backgroundColor: "white", padding: 16, borderRadius: 16, marginBottom: 10 }}>
              <Text style={{ fontWeight: "700", fontSize: 16 }}>{item.name}</Text>
              <Text style={{ color: "#5c6b70" }}>{item.district} · {item.available}/{item.capacity} · ₺{item.baseHourlyRate}/hr · {item.availabilityStatus}</Text>
            </Pressable>
          </Link>
        )}
      />
    </View>
  );
}
