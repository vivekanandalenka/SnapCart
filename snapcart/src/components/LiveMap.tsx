
"use client";

import React, { useEffect } from "react";
import "leaflet/dist/leaflet.css";
import L, { LatLngExpression } from "leaflet";

import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  Polyline,
  useMap,
} from "react-leaflet";

interface ILocation {
  latitude: number;
  longitude: number;
}

interface IProps {
  userLocation: ILocation;
  deliveryBoyLocation: ILocation;
}


// Map automatically updates when locations change
function MapUpdater({
  userLocation,
  deliveryBoyLocation,
}: IProps) {
  const map = useMap();

  useEffect(() => {
    const hasUserLocation =
      userLocation.latitude !== 0 &&
      userLocation.longitude !== 0;

    const hasDeliveryBoyLocation =
      deliveryBoyLocation.latitude !== 0 &&
      deliveryBoyLocation.longitude !== 0;

    if (hasUserLocation && hasDeliveryBoyLocation) {
      const bounds = L.latLngBounds(
        [
          userLocation.latitude,
          userLocation.longitude,
        ],
        [
          deliveryBoyLocation.latitude,
          deliveryBoyLocation.longitude,
        ]
      );

      map.fitBounds(bounds, {
        padding: [40, 40],
        maxZoom: 15,
      });
    } else if (hasDeliveryBoyLocation) {
      map.setView(
        [
          deliveryBoyLocation.latitude,
          deliveryBoyLocation.longitude,
        ],
        15
      );
    } else if (hasUserLocation) {
      map.setView(
        [
          userLocation.latitude,
          userLocation.longitude,
        ],
        15
      );
    }
  }, [map, userLocation, deliveryBoyLocation]);

  return null;
}

function LiveMap({
  userLocation,
  deliveryBoyLocation,
}: IProps) {
  // Customer location icon
  const userIcon = L.icon({
    iconUrl:
      "https://cdn-icons-png.flaticon.com/128/4821/4821951.png",
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40],
  });

  // Delivery boy icon
  const deliveryBoyIcon = L.icon({
    iconUrl:
      "https://cdn-icons-png.flaticon.com/128/9561/9561688.png",
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40],
  });

  const hasUserLocation =
    userLocation.latitude !== 0 &&
    userLocation.longitude !== 0;

  const hasDeliveryBoyLocation =
    deliveryBoyLocation.latitude !== 0 &&
    deliveryBoyLocation.longitude !== 0;

  // Green route between customer and delivery boy
  const linePositions: LatLngExpression[] =
    hasUserLocation && hasDeliveryBoyLocation
      ? [
          [
            userLocation.latitude,
            userLocation.longitude,
          ],
          [
            deliveryBoyLocation.latitude,
            deliveryBoyLocation.longitude,
          ],
        ]
      : [];

  // Initial map center
  const center: LatLngExpression =
    hasDeliveryBoyLocation
      ? [
          deliveryBoyLocation.latitude,
          deliveryBoyLocation.longitude,
        ]
      : hasUserLocation
      ? [
          userLocation.latitude,
          userLocation.longitude,
        ]
      : [20.5937, 78.9629];

  return (
    <div className="relative z-2 w-full h-[320px] sm:h-[380px] overflow-hidden rounded-xl border border-gray-200 shadow-sm bg-white">
      <MapContainer
        center={center}
        zoom={13}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        {/* OpenStreetMap */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Automatically update map */}
        <MapUpdater
          userLocation={userLocation}
          deliveryBoyLocation={deliveryBoyLocation}
        />

        {/* Customer Delivery Address */}
        {hasUserLocation && (
          <Marker
            position={[
              userLocation.latitude,
              userLocation.longitude,
            ]}
            icon={userIcon}
          >
            <Popup>
              <div className="font-medium">
                Delivery Address
              </div>
            </Popup>
          </Marker>
        )}

        {/* Delivery Boy */}
        {hasDeliveryBoyLocation && (
          <Marker
            position={[
              deliveryBoyLocation.latitude,
              deliveryBoyLocation.longitude,
            ]}
            icon={deliveryBoyIcon}
          >
            <Popup>
              <div className="font-medium">
                Delivery Boy
              </div>
            </Popup>
          </Marker>
        )}

        {/* Green Route Line */}
        {linePositions.length > 0 && (
          <Polyline
            positions={linePositions}
            pathOptions={{
              color: "#15803d",
              weight: 4,
              opacity: 0.9,
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}

export default LiveMap;
