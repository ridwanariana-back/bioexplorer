"use client";
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix icon marker Leaflet yang sering hilang di Next.js
const customIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

export default function MapComponent({ points }: { points: { decimalLatitude: number, decimalLongitude: number }[] }) {
  // Koordinat tengah (default ke Indonesia jika tidak ada data)
  const center: [number, number] = points.length > 0 
    ? [points[0].decimalLatitude, points[0].decimalLongitude] 
    : [-2.5489, 118.0149];

  return (
    <MapContainer center={center} zoom={2} style={{ height: '100%', width: '100%' }}>
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      {points.map((p, idx) => (
        <Marker key={idx} position={[p.decimalLatitude, p.decimalLongitude]} icon={customIcon}>
          <Popup>Location of species found.</Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}