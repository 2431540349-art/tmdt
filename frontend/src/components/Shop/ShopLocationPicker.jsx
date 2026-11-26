import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

const marker = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

const ShopLocationPicker = ({ value, onChange }) => {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const map = L.map(containerRef.current, {
      scrollWheelZoom: false,
    }).setView([16, 107.5], 5);
    mapRef.current = map;

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    const updateLocation = (latitude, longitude) => {
      onChangeRef.current([longitude, latitude]);
    };

    map.on("click", (event) => {
      updateLocation(event.latlng.lat, event.latlng.lng);
    });

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !value || value.length !== 2) {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      return;
    }

    const [longitude, latitude] = value;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;
    const position = [latitude, longitude];

    if (!markerRef.current) {
      markerRef.current = L.marker(position, {
        icon: marker,
        draggable: true,
      }).addTo(map);
      markerRef.current.on("dragend", (event) => {
        const point = event.target.getLatLng();
        onChangeRef.current([point.lng, point.lat]);
      });
    } else {
      markerRef.current.setLatLng(position);
    }

    map.setView(position, Math.max(map.getZoom(), 14));
  }, [value]);

  return (
    <div
      ref={containerRef}
      role="application"
      aria-label="Bản đồ chọn vị trí cửa hàng"
      className="h-64 w-full rounded-lg border border-gray-300"
    />
  );
};

export default ShopLocationPicker;
