import { useEffect } from 'react';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { Link } from 'react-router-dom';
import { formatPrice, locationLine } from '../utils';

function FitBounds({ points }) {
  const map = useMap();
  useEffect(() => {
    if (!points.length) return;
    if (points.length === 1) map.setView(points[0], 13);
    else map.fitBounds(points, { padding: [40, 40], maxZoom: 14 });
  }, [points, map]);
  return null;
}

const toLatLng = (p) => (p.location?.coordinates ? [p.location.coordinates[1], p.location.coordinates[0]] : null);

/** Shows listings as pins. Listings without coordinates are skipped. */
export default function MapView({ items, height = 520 }) {
  const withCoords = items.map((p) => ({ p, pos: toLatLng(p) })).filter((x) => x.pos);
  const points = withCoords.map((x) => x.pos);

  return (
    <MapContainer center={[22.5, 79]} zoom={5} style={{ height, width: '100%' }} scrollWheelZoom={false} className="map">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitBounds points={points} />
      {withCoords.map(({ p, pos }) => (
        <Marker key={p._id || `${p.provider}:${p.id}`} position={pos}>
          <Popup>
            <strong>{formatPrice(p.price)}</strong>
            <br />
            {p.title}
            <br />
            <span className="muted">{locationLine(p)}</span>
            <br />
            <Link
              to={p.external ? `/external/${p.provider}/${encodeURIComponent(p.id)}` : `/property/${p._id}`}
              state={p.external ? { listing: p } : undefined}
            >
              View details
            </Link>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
