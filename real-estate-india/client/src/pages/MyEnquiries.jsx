import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import StatusBadge from '../components/StatusBadge.jsx';
import { formatDate, formatPrice, locationLine } from '../utils';

export default function MyEnquiries() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/enquiries/mine').then((r) => setItems(r.data)).catch((e) => setError(errMsg(e)));
  }, []);

  return (
    <div className="container page">
      <h1>My enquiries</h1>
      <p className="muted">Our team contacts you on the number you gave. Status updates appear here.</p>
      {error && <p className="alert alert-error">{error}</p>}
      {items === null && !error && <p className="muted">Loading…</p>}
      {items?.length === 0 && (
        <div className="empty">
          <h3>No enquiries yet</h3>
          <p className="muted">Open a property and choose “Send enquiry”.</p>
          <Link className="btn btn-primary" to="/search">
            Browse properties
          </Link>
        </div>
      )}
      <ul className="rows">
        {items?.map((e) => (
          <li key={e._id} className="row">
            <div className="row-main">
              {e.property ? (
                <Link to={`/property/${e.property._id}`}>
                  <strong>{e.property.title}</strong>
                </Link>
              ) : (
                <strong>{e.external?.title || 'Listing no longer available'}</strong>
              )}
              <p className="muted small">
                {e.property ? `${locationLine(e.property)} · ${formatPrice(e.property.price)} · ` : ''}
                Sent {formatDate(e.createdAt)}
              </p>
            </div>
            <StatusBadge status={e.status} />
          </li>
        ))}
      </ul>
    </div>
  );
}
