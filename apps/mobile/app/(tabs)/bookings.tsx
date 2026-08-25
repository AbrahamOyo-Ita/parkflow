import { useQuery } from "@tanstack/react-query";
import { Link } from "expo-router";
import { Text, View } from "react-native";
import { api } from "../../lib/api";

export default function Bookings() {
  const { data } = useQuery({
    queryKey: ["bookings"],
    queryFn: () => api.bookings() as Promise<{ upcoming: { id: string; bookingNumber: string; status: string }[]; active: { id: string; bookingNumber: string; status: string }[]; history: { id: string; bookingNumber: string; status: string }[] }>,
  });
  const all = [...(data?.active ?? []), ...(data?.upcoming ?? []), ...(data?.history ?? [])];
  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: "#f4efe6" }}>
      {all.length === 0 && <Text>No bookings yet.</Text>}
      {all.map((b) => (
        <Link key={b.id} href={`/booking/${b.id}`} style={{ padding: 12, backgroundColor: "white", borderRadius: 12, marginBottom: 8 }}>
          <Text>{b.bookingNumber} · {b.status}</Text>
        </Link>
      ))}
    </View>
  );
}
