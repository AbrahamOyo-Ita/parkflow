import { useMutation, useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Alert, Pressable, Text, View } from "react-native";
import { api } from "../../lib/api";

export default function Book() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const me = useQuery({ queryKey: ["me"], queryFn: () => api.me() as Promise<{ vehicles: { id: string }[] }> });
  const quote = useQuery({
    queryKey: ["quote", id],
    queryFn: () => api.quote(id, 120, new Date(Date.now() + 3600_000).toISOString()) as Promise<{ totalAmount: number; baseAmount: number; dynamicAdjustment: number; serviceFee: number }>,
  });
  const go = useMutation({
    mutationFn: async () => {
      const vehicleId = me.data?.vehicles[0]?.id;
      if (!vehicleId) throw new Error("No vehicle");
      const hold = (await api.hold({
        facilityId: id,
        vehicleId,
        startTime: new Date(Date.now() + 3600_000).toISOString(),
        durationMinutes: 120,
      })) as { hold: { id: string } };
      return api.confirmBooking({ holdId: hold.hold.id, paymentMethodToken: "visa_4242" }) as Promise<{ id: string }>;
    },
    onSuccess: (b) => router.replace(`/booking/${b.id}`),
    onError: (e: Error) => Alert.alert("Reservation failed", e.message),
  });
  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: "#f4efe6" }}>
      <Text>Two-hour Smart Price</Text>
      <Text style={{ fontSize: 28, fontWeight: "700", marginVertical: 8 }}>₺{quote.data?.totalAmount ?? "…"}</Text>
      <Text>Base ₺{quote.data?.baseAmount} · demand ₺{quote.data?.dynamicAdjustment} · fee ₺{quote.data?.serviceFee}</Text>
      <Pressable
        disabled={go.isPending || me.isLoading || quote.isLoading || !me.data?.vehicles.length}
        onPress={() => go.mutate()}
        style={{
          marginTop: 20,
          backgroundColor: "#0e3a45",
          padding: 14,
          borderRadius: 12,
          opacity: go.isPending || me.isLoading || quote.isLoading || !me.data?.vehicles.length ? 0.55 : 1,
        }}
      >
        <Text style={{ color: "white", textAlign: "center" }}>
          {go.isPending ? "Confirming…" : me.isLoading ? "Loading vehicle…" : "Confirm with Visa 4242"}
        </Text>
      </Pressable>
    </View>
  );
}
