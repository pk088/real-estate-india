import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../auth.jsx';
import PropertyCard from '../components/PropertyCard.jsx';

export default function Favourites() {
  const { user } = useAuth();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/favourites').then((r) => setItems(r.data)).catch((e) => setError(errMsg(e)));
  }, []);

  // Properties disappear from this page as soon as the person un-saves them.
  const visible = (items || []).filter((p) => user?.favourites?.includes(String(p._id)));

  return (
    <div className="container page">
      <h1>Saved properties</h1>
      {error && <p className="alert alert-error">{error}</p>}
      {items === null && !error && <p className="muted">Loading…</p>}
      {items !== null && visible.length === 0 && (
        <div className="empty">
          <h3>Nothing saved yet</h3>
          <p className="muted">Tap the heart on any property to keep it here.</p>
          <Link className="btn btn-primary" to="/search">
            Browse properties
          </Link>
        </div>
      )}
      <div className="grid">
        {visible.map((p) => (
          <PropertyCard key={p._id} property={p} />
        ))}
      </div>
    </div>
  );
}
