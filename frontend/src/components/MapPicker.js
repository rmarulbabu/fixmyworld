import React, { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Navigation, Loader2 } from 'lucide-react';

// Fix default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Custom purple marker
const purpleIcon = new L.DivIcon({
  html: `<div style="width:20px;height:20px;background:linear-gradient(135deg,#9333EA,#EC4899);border-radius:50%;border:3px solid white;box-shadow:0 0 12px rgba(147,51,234,0.6);"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
  className: '',
});

const API = process.env.REACT_APP_BACKEND_URL;

const MapClickHandler = ({ onLocationSelect }) => {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
};

const FlyToLocation = ({ position }) => {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.flyTo(position, 15, { duration: 1.5 });
    }
  }, [position, map]);
  return null;
};

const MapPicker = ({ onLocationChange, initialPosition, height = '300px', interactive = true }) => {
  const [position, setPosition] = useState(initialPosition || null);
  const [geoLoading, setGeoLoading] = useState(false);
  const mapCenter = position || [13.0827, 80.2707]; // Chennai default

  const handleLocationSelect = async (lat, lng) => {
    if (!interactive) return;
    setPosition([lat, lng]);
    try {
      const res = await fetch(`${API}/api/reverse-geocode?lat=${lat}&lng=${lng}`);
      const data = await res.json();
      onLocationChange?.({ lat, lng, address: data.address });
    } catch {
      onLocationChange?.({ lat, lng, address: `${lat.toFixed(6)}, ${lng.toFixed(6)}` });
    }
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) return;
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        handleLocationSelect(pos.coords.latitude, pos.coords.longitude);
        setGeoLoading(false);
      },
      () => setGeoLoading(false),
      { enableHighAccuracy: true }
    );
  };

  return (
    <div data-testid="map-picker" className="relative">
      {interactive && (
        <div className="flex items-center gap-3 mb-3">
          <button
            type="button"
            onClick={useMyLocation}
            data-testid="use-my-location-btn"
            className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium bg-white/[0.03] border border-white/[0.08] text-white/70 hover:text-white hover:border-purple-500/30"
          >
            {geoLoading ? <Loader2 size={14} className="animate-spin" /> : <Navigation size={14} />}
            Use My Location
          </button>
          {position && (
            <span className="text-xs text-white/30 font-mono">
              {position[0].toFixed(4)}, {position[1].toFixed(4)}
            </span>
          )}
        </div>
      )}
      <div style={{ height }} className="rounded-2xl overflow-hidden">
        <MapContainer
          center={mapCenter}
          zoom={position ? 15 : 11}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={interactive}
          dragging={interactive}
          zoomControl={interactive}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          />
          {interactive && <MapClickHandler onLocationSelect={handleLocationSelect} />}
          {position && <Marker position={position} icon={purpleIcon} draggable={interactive}
            eventHandlers={interactive ? {
              dragend: (e) => {
                const { lat, lng } = e.target.getLatLng();
                handleLocationSelect(lat, lng);
              }
            } : {}}
          />}
          {position && <FlyToLocation position={position} />}
        </MapContainer>
      </div>
      {interactive && !position && (
        <p className="text-xs text-white/20 mt-2 flex items-center gap-1">
          <MapPin size={12} /> Click on the map to pin your complaint location
        </p>
      )}
    </div>
  );
};

export default MapPicker;
