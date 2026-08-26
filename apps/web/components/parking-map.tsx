"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { FacilityCardData } from "./parking-card";
import { formatMoney } from "@/lib/format";

type FacilityPin = FacilityCardData & { latitude: number; longitude: number };

function statusIcon(status: string) {
  const color = status === "AVAILABLE" ? "#1f7a54" : status === "LIMITED" ? "#c47b16" : "#b42318";
  const label = status === "FULL" ? "FULL" : status === "LIMITED" ? "LOW" : "OPEN";
  return L.divIcon({
    className: "parkflow-map-pin",
    iconSize: [52, 24],
    iconAnchor: [26, 12],
    html: `<div style="background:${color};color:#fff;padding:4px 8px;border-radius:999px;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,.2);text-align:center">${label}</div>`,
  });
}

export default function ParkingMap({ facilities }: { facilities: FacilityPin[] }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // Guard against HMR / Strict Mode leaving a half-initialized map on the node.
    if ((el as HTMLDivElement & { _leaflet_id?: number })._leaflet_id) {
      el.innerHTML = "";
      delete (el as HTMLDivElement & { _leaflet_id?: number })._leaflet_id;
    }

    const map = L.map(el, {
      center: [41.04, 28.99],
      zoom: 12,
      scrollWheelZoom: true,
    });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
    }).addTo(map);
    markersRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    setReady(true);

    const invalidate = () => map.invalidateSize();
    const raf = requestAnimationFrame(invalidate);
    window.addEventListener("resize", invalidate);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", invalidate);
      setReady(false);
      map.remove();
      mapRef.current = null;
      markersRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const group = markersRef.current;
    const map = mapRef.current;
    if (!group || !map) return;

    group.clearLayers();
    const bounds: L.LatLngExpression[] = [];
    for (const f of facilities) {
      if (!Number.isFinite(f.latitude) || !Number.isFinite(f.longitude)) continue;
      const pos: L.LatLngExpression = [f.latitude, f.longitude];
      bounds.push(pos);
      const marker = L.marker(pos, { icon: statusIcon(f.availabilityStatus) });
      marker.bindPopup(
        `<strong>${f.name}</strong><br/>${f.available} spaces · ${formatMoney(f.baseHourlyRate)}/hr`,
      );
      group.addLayer(marker);
    }
    if (bounds.length > 0) {
      map.fitBounds(L.latLngBounds(bounds).pad(0.2), { maxZoom: 13, animate: false });
      requestAnimationFrame(() => map.invalidateSize());
    }
  }, [facilities, ready]);

  return <div ref={containerRef} className="h-full w-full rounded-2xl [&_.parkflow-map-pin]:border-0 [&_.parkflow-map-pin]:bg-transparent" />;
}
