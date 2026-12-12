import { useEffect, useState } from 'react';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { geocode } from '../utils';

function ClickToPin({ onPick }) {
  useMapEvents({ click: (e) => onPick({ lat: e.latlng.lat, lng: e.latlng.lng }) });
  return null;
}

function Recenter({ value }) {
  const map = useMap();
  useEffect(() => {
    if (value) map.setView([value.lat, value.lng], Math.max(map.getZoom(), 14));
  }, [value?.lat, value?.lng]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

/** Lets a seller search for a place, then click the map to pin the exact spot. */
export default function LocationPicker({ value, onChange }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [msg, setMsg] = useState('');

  async function search(e) {
    e.preventDefault();
    if (!query.trim()) return;
    setMsg('Searching…');
    try {
      const found = await geocode(query);
      setResults(found);
      setMsg(found.length ? '' : 'No match. Try a nearby landmark or the town name.');
    } catch (err) {
      setMsg('Place search is unavailable right now. Click the map to drop a pin instead.');
    }
  }

  return (
    <div className="picker">
      <div className="picker-search">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && search(e)}
          placeholder="Search a locality or landmark, e.g. Baner, Pune"
          aria-label="Search for a place"
        />
        <button type="button" className="btn" onClick={search}>
          Find on map
        </button>
      </div>
      {msg && <p className="muted small">{msg}</p>}
      {results.length > 0 && (
        <ul className="picker-results">
          {results.map((r) => (
            <li key={`${r.lat},${r.lng}`}>
              <button
                type="button"
                onClick={() => {
                  onChange({ lat: r.lat, lng: r.lng });
                  setResults([]);
                }}
              >
                {r.label}
              </button>
            </li>
          ))}
        </ul>
      )}
      <MapContainer center={value ? [value.lat, value.lng] : [22.5, 79]} zoom={value ? 14 : 5} style={{ height: 320 }} className="map">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickToPin onPick={onChange} />
        <Recenter value={value} />
        {value && <Marker position={[value.lat, value.lng]} />}
      </MapContainer>
      <p className="muted small">
        {value ? `Pinned at ${value.lat.toFixed(5)}, ${value.lng.toFixed(5)}. Click the map to move the pin.` : 'Click the map to pin the property.'}
      </p>
    </div>
  );
}
