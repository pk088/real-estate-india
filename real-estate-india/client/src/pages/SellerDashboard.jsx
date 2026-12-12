import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api';
import StatusBadge from '../components/StatusBadge.jsx';
import { TYPE_LABELS, formatDate, formatPrice, locationLine } from '../utils';

export default function SellerDashboard() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  const load = () => api.get('/seller/properties').then((r) => setItems(r.data)).catch((e) => setError(errMsg(e)));
  useEffect(() => {
    load();
  }, []);

  async function remove(p) {
    if (!window.confirm(`Delete “${p.title}”? This cannot be undone.`)) return;
    try {
      await api.delete(`/seller/properties/${p._id}`);
      setItems((list) => list.filter((x) => x._id !== p._id));
    } catch (e) {
      setError(errMsg(e));
    }
  }

  return (
    <div className="container page">
      <div className="section-head">
        <h1>My listings</h1>
        <Link className="btn btn-primary" to="/seller/properties/new">
          Add a property
        </Link>
      </div>
      <p className="muted">
        New and edited listings are reviewed by our team before buyers can see them. When a property sells, our commission is a
        percentage of the sale price.
      </p>
      {error && <p className="alert alert-error">{error}</p>}
      {items === null && !error && <p className="muted">Loading…</p>}
      {items?.length === 0 && (
        <div className="empty">
          <h3>You have not listed a property yet</h3>
          <p className="muted">Add photos, a price and the exact location on the map.</p>
          <Link className="btn btn-primary" to="/seller/properties/new">
            Add your first property
          </Link>
        </div>
      )}
      <ul className="rows">
        {items?.map((p) => (
          <li key={p._id} className="row row-photo">
            <img src={p.photos?.[0]?.url} alt="" />
            <div className="row-main">
              <strong>{p.title}</strong>
              <p className="muted small">
                {TYPE_LABELS[p.type]} · {locationLine(p)} · {formatPrice(p.price)} · Added {formatDate(p.createdAt)}
              </p>
              {p.status === 'rejected' && p.rejectionReason && <p className="alert alert-error small">Rejected: {p.rejectionReason}</p>}
              {p.status === 'approved' && <p className="muted small">Commission on sale: {p.commissionPercent}%</p>}
            </div>
            <div className="row-actions">
              <StatusBadge status={p.status} />
              {p.status === 'approved' && <Link to={`/property/${p._id}`}>View</Link>}
              {p.status !== 'sold' && <Link to={`/seller/properties/${p._id}/edit`}>Edit</Link>}
              <button className="link-btn danger" onClick={() => remove(p)}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
