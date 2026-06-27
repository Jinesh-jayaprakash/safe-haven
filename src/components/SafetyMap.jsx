import { useMemo, useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from 'react-leaflet';
import L from 'leaflet';
import { useLocation } from '../context/LocationContext';
import LiveLocationBar from './LiveLocationBar';
import 'leaflet/dist/leaflet.css';

const PLACE_OFFSETS = [
  { name: 'Police Station', type: 'police', dlat: 0.004, dlng: 0.003, icon: '👮' },
  { name: 'Community Church', type: 'church', dlat: 0.006, dlng: -0.002, icon: '⛪' },
  { name: 'Local Temple', type: 'temple', dlat: -0.003, dlng: 0.005, icon: '🛕' },
  { name: 'Police Station (North)', type: 'police', dlat: 0.008, dlng: -0.004, icon: '👮' },
  { name: 'St. Mary Church', type: 'church', dlat: -0.005, dlng: -0.003, icon: '⛪' },
  { name: 'Hanuman Temple', type: 'temple', dlat: 0.002, dlng: 0.007, icon: '🛕' },
];

const typeColors = {
  police: '#2563eb',
  church: '#7c3aed',
  temple: '#d97706',
};

function createIcon(emoji, color) {
  return L.divIcon({
    html: `<div style="background:${color};width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:18px;border:2.5px solid white;box-shadow:0 2px 12px rgba(0,0,0,0.18)">${emoji}</div>`,
    className: '',
    iconSize: [38, 38],
    iconAnchor: [19, 19],
  });
}

function MapCenter({ position }) {
  const map = useMap();
  useEffect(() => {
    map.setView([position.lat, position.lng], map.getZoom());
  }, [position, map]);
  return null;
}

function MapUpdater({ position, isLive }) {
  const map = useMap();
  useEffect(() => {
    if (isLive) map.setView([position.lat, position.lng], 15);
  }, [position.lat, position.lng, isLive, map]);
  return null;
}

export default function SafetyMap() {
  const { position, isLive, accuracy } = useLocation();
  const [filter, setFilter] = useState('all');

  const safetyPlaces = useMemo(
    () =>
      PLACE_OFFSETS.map((p) => ({
        ...p,
        lat: position.lat + p.dlat,
        lng: position.lng + p.dlng,
      })),
    [position.lat, position.lng]
  );

  const filtered =
    filter === 'all' ? safetyPlaces : safetyPlaces.filter((p) => p.type === filter);

  const mapCenter = [position.lat, position.lng];

  return (
    <div>
      <LiveLocationBar />

      <div className="map-toolbar">
        {[
          { key: 'all', label: 'All Places' },
          { key: 'police', label: '👮 Police' },
          { key: 'church', label: '⛪ Churches' },
          { key: 'temple', label: '🛕 Temples' },
        ].map((f) => (
          <button
            key={f.key}
            type="button"
            className={`btn ${filter === f.key ? 'btn-primary' : 'btn-outline'}`}
            style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      <MapContainer center={mapCenter} zoom={isLive ? 15 : 14} style={{ height: '450px', borderRadius: '16px' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapCenter position={position} />
        <MapUpdater position={position} isLive={isLive} />
        <Marker position={mapCenter} icon={createIcon('📍', isLive ? '#16a34a' : '#dc2626')}>
          <Popup>
            <strong>{isLive ? 'Your live location' : 'Your approximate location'}</strong>
            <br />
            {position.lat.toFixed(5)}, {position.lng.toFixed(5)}
            {accuracy && isLive && <><br />Accuracy: ±{Math.round(accuracy)}m</>}
          </Popup>
        </Marker>
        {isLive && accuracy && (
          <Circle
            center={mapCenter}
            radius={accuracy}
            pathOptions={{ color: '#16a34a', fillColor: '#16a34a', fillOpacity: 0.08, weight: 1 }}
          />
        )}
        {filtered.map((place) => (
          <Marker
            key={place.name}
            position={[place.lat, place.lng]}
            icon={createIcon(place.icon, typeColors[place.type])}
          >
            <Popup>
              <strong>{place.name}</strong>
              <br />
              Type: {place.type.charAt(0).toUpperCase() + place.type.slice(1)}
              <br />
              <em>Safe place — go here if you need help</em>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      <div className="card-grid" style={{ marginTop: '1.25rem' }}>
        {filtered.map((place) => (
          <div key={place.name} className="card place-card">
            <span className="place-icon">{place.icon}</span>
            <div>
              <strong>{place.name}</strong>
              <p className="place-meta">
                {place.type.charAt(0).toUpperCase() + place.type.slice(1)} · Safe Zone
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
