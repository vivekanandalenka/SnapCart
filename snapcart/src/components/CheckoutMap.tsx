
"use client";

import React, { useEffect } from "react";
import L, { LatLngExpression } from "leaflet";
import { MapContainer, Marker, TileLayer, useMap } from "react-leaflet";

interface CheckoutMapProps {
  position: [number, number];
  setPosition: (position: [number, number]) => void;
}

const markerIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/128/684/684908.png",
  iconSize: [40, 40],
  iconAnchor: [20, 40],
});

function DraggableMarker({
  position,
  setPosition,
}: CheckoutMapProps) {
  const map = useMap();

  useEffect(() => {
    map.setView(position as LatLngExpression, 15, {
      animate: true,
    });
  }, [position, map]);

  return (
    <Marker
      position={position as LatLngExpression}
      icon={markerIcon}
      draggable={true}
      eventHandlers={{
        dragend: (e) => {
          const { lat, lng } = e.target.getLatLng();
          setPosition([lat, lng]);
        },
      }}
    />
  );
}

function CheckoutMap({ position, setPosition }: CheckoutMapProps) {
  return (
    <MapContainer
      center={position}
      zoom={13}
      scrollWheelZoom={true}
      className="w-full h-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <DraggableMarker
        position={position}
        setPosition={setPosition}
      />
    </MapContainer>
  );
}

export default CheckoutMap;
