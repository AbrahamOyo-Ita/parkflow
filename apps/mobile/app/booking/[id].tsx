import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocalSearchParams } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { api } from "../../lib/api";

export default function Booking() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["booking", id],
    queryFn: () => api.booking(id) as Promise<{ bookingNumber: string; status: string; facility: { name: string } }>,
  });
  const checkIn = useMutation({ mutationFn: () => api.checkIn(id), onSuccess: () => qc.invalidateQueries({ queryKey: ["booking", id] }) });
  const checkOut = useMutation({ mutationFn: () => api.checkOut(id), onSuccess: () => qc.invalidateQueries({ queryKey: ["booking", id] }) });
  if (!data) return null;
  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: "#f4efe6" }}>
      <Text style={{ fontSize: 22, fontWeight: "700" }}>{data.bookingNumber}</Text>
      <Text>{data.facility.name}</Text>
      <Text>{data.status}</Text>
      {data.status === "CONFIRMED" && (
        <Pressable onPress={() => checkIn.mutate()} style={btn}>
          <Text style={{ color: "white" }}>Simulate arrival</Text>
        </Pressable>
      )}
      {data.status === "ACTIVE" && (
        <Pressable onPress={() => checkOut.mutate()} style={btn}>
          <Text style={{ color: "white" }}>Simulate exit</Text>
        </Pressable>
      )}
    </View>
  );
}
const btn = { marginTop: 16, backgroundColor: "#0e3a45", padding: 12, borderRadius: 10, alignItems: "center" as const };
