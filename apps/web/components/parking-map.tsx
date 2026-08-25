"use client";

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { FacilityCardData } from "./parking-card";
import { formatMoney } from "@/lib/format";

function icon(status: string) {
  const color = status === "AVAILABLE" ? "#1f7a54" : status === "LIMITED" ? "#c47b16" : "#b42318";
  return L.divIcon({
    className: "",
    html: `<div style="background:${color};color:white;padding:4px 8px;border-radius:999px;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.2)">${status === "FULL" ? "FULL" : ""}</div>`,
  });
}

export default function ParkingMap({ facilities }: { facilities: (FacilityCardData & { latitude: number; longitude: number })[] }) {
  return (
    <MapContainer center={[41.04, 28.99]} zoom={12} style={{ height: "100%", width: "100%", borderRadius: 16 }} scrollWheelZoom>
      <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {facilities.map((f) => (
        <Marker key={f.id} position={[f.latitude, f.longitude]} icon={icon(f.availabilityStatus)}>
          <Popup>
            <strong>{f.name}</strong>
            <br />
            {f.available} spaces · {formatMoney(f.baseHourlyRate)}/hr
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
