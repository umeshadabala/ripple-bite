'use client';

import { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';

interface LocationMapProps {
  pickupLat: number | null;
  pickupLng: number | null;
  pickupLabel: string;
  deliveryLat?: number | null;
  deliveryLng?: number | null;
  deliveryLabel?: string;
  heightClassName?: string;
}

export function LocationMap({
  pickupLat,
  pickupLng,
  pickupLabel,
  deliveryLat,
  deliveryLng,
  deliveryLabel,
  heightClassName = 'h-64',
}: LocationMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const hasPickup = pickupLat !== null && pickupLng !== null;
  const hasDelivery =
    deliveryLat !== undefined &&
    deliveryLng !== undefined &&
    deliveryLat !== null &&
    deliveryLng !== null;

  useEffect(() => {
    if (!hasPickup || !containerRef.current) return;

    let isMounted = true;
    let mapInstance: import('leaflet').Map | null = null;

    (async () => {
      const L = await import('leaflet');
      if (!isMounted || !containerRef.current) return;

      const map = L.map(containerRef.current, {
        center: [pickupLat as number, pickupLng as number],
        zoom: 13,
        scrollWheelZoom: false,
      });
      mapInstance = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);

      const pickupMarker = L.circleMarker([pickupLat as number, pickupLng as number], {
        radius: 8,
        color: '#EA580C',
        fillColor: '#EA580C',
        fillOpacity: 0.9,
        weight: 2,
      }).addTo(map);
      pickupMarker.bindPopup(`<strong>Pickup:</strong> ${pickupLabel}`);

      if (hasDelivery) {
        const deliveryMarker = L.circleMarker(
          [deliveryLat as number, deliveryLng as number],
          {
            radius: 8,
            color: '#174B3A',
            fillColor: '#174B3A',
            fillOpacity: 0.9,
            weight: 2,
          }
        ).addTo(map);
        deliveryMarker.bindPopup(
          `<strong>Destination:</strong> ${deliveryLabel ?? 'Recipient NGO'}`
        );

        L.polyline(
          [
            [pickupLat as number, pickupLng as number],
            [deliveryLat as number, deliveryLng as number],
          ],
          {
            color: '#174B3A',
            weight: 2,
            dashArray: '6 6',
          }
        ).addTo(map);

        map.fitBounds(
          [
            [pickupLat as number, pickupLng as number],
            [deliveryLat as number, deliveryLng as number],
          ],
          { padding: [36, 36] }
        );
      }
    })();

    return () => {
      isMounted = false;
      if (mapInstance) {
        mapInstance.remove();
      }
    };
  }, [hasPickup, hasDelivery, pickupLat, pickupLng, pickupLabel, deliveryLat, deliveryLng, deliveryLabel]);

  if (!hasPickup) {
    return (
      <div
        className={`${heightClassName} w-full rounded-lg border border-dashed border-[#CBD3CD] bg-[#F8FAF7] flex items-center justify-center p-4 text-center text-xs text-[#6B766F]`}
      >
        Coordinates unavailable for this location. Address details are shown in the task card.
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div
        ref={containerRef}
        className={`${heightClassName} w-full rounded-lg border border-[#E2E7E3] overflow-hidden z-0`}
      />
      <p className="text-[11px] text-[#6B766F]">
        OpenStreetMap reference view. Straight-line corridor shown is approximate; live GPS and
        turn-by-turn road routing are not enabled in this demo.
      </p>
    </div>
  );
}
