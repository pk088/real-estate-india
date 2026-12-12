import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../auth.jsx';

export default function FavouriteButton({ propertyId, className = '' }) {
  const { user, setFavourites } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const saved = Boolean(user?.favourites?.includes(String(propertyId)));

  async function toggle(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!user) return navigate('/login', { state: { from: window.location.pathname + window.location.search } });
    if (user.role === 'admin' || busy) return;
    setBusy(true);
    try {
      const res = saved ? await api.delete(`/favourites/${propertyId}`) : await api.post(`/favourites/${propertyId}`);
      setFavourites(res.data.favourites);
    } catch (err) {
      /* the heart simply stays as it was */
    } finally {
      setBusy(false);
    }
  }

  if (user?.role === 'admin') return null;
  return (
    <button
      type="button"
      className={`fav ${saved ? 'is-saved' : ''} ${className}`}
      onClick={toggle}
      aria-pressed={saved}
      aria-label={saved ? 'Remove from saved properties' : 'Save this property'}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path
          d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.7 5 6 5c2 0 3.4 1.1 4 2.3h4C14.6 6.1 16 5 18 5c3.3 0 5.1 3.4 3.6 6.8C19.5 16.4 12 21 12 21z"
          fill={saved ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
