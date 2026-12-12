import { useEffect, useState } from 'react';
import api, { errMsg } from '../../api';
import StatusBadge from '../../components/StatusBadge.jsx';
import { TYPE_LABELS, formatArea, formatDate, formatPrice, locationLine } from '../../utils';

function Row({ p, onChange, onDelete, onError }) {
  const [pct, setPct] = useState(String(p.commissionPercent ?? 2));
  const [busy, setBusy] = useState(false);

  async function review(action) {
    let body = { action };
    if (action === 'approve') body.commissionPercent = Number(pct);
    if (action === 'reject') {
      const reason = window.prompt('Why is this listing being rejected? The seller will see this.');
      if (!reason) return;
      body.reason = reason;
    }
    setBusy(true);
    try {
      const { data } = await api.patch(`/admin/properties/${p._id}/review`, body);
      onChange({ ...p, ...data });
    } catch (e) {
      onError(errMsg(e));
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(`Delete “${p.title}” permanently?`)) return;
    try {
      await api.delete(`/admin/properties/${p._id}`);
      onDelete(p._id);
    } catch (e) {
      onError(errMsg(e));
    }
  }

  return (
    <li className="row row-photo row-top">
      <div className="mini-gallery">
        {p.photos?.slice(0, 3).map((ph) => (
          <a key={ph.url} href={ph.url} target="_blank" rel="noreferrer noopener">
            <img src={ph.url} alt="" />
          </a>
        ))}
      </div>
      <div className="row-main">
        <strong>{p.title}</strong>
        <p className="muted small">
          {TYPE_LABELS[p.type]} · {formatPrice(p.price)} · {formatArea(p.areaValue, p.areaUnit)} · {locationLine(p)} · Added {formatDate(p.createdAt)}
        </p>
        {p.address && <p className="small">Address: {p.address}</p>}
        {p.description && <p className="small clamp">{p.description}</p>}
        <p className="small">
          Seller: {p.seller?.name} · {p.seller?.phone} · {p.seller?.email}
        </p>
        {p.rejectionReason && <p className="small muted">Rejection reason: {p.rejectionReason}</p>}
      </div>
      <div className="row-actions col">
        <StatusBadge status={p.status} />
        {p.status !== 'sold' && (
          <>
            <label className="inline small">
              Commission %
              <input type="number" min="0" max="50" step="0.1" value={pct} onChange={(e) => setPct(e.target.value)} className="narrow-input" />
            </label>
            {p.status !== 'approved' && (
              <button className="btn btn-primary" disabled={busy} onClick={() => review('approve')}>
                Approve
              </button>
            )}
            {p.status === 'approved' && (
              <button className="btn" disabled={busy} onClick={() => review('approve')}>
                Update commission
              </button>
            )}
            {p.status !== 'rejected' && (
              <button className="btn" disabled={busy} onClick={() => review('reject')}>
                Reject
              </button>
            )}
          </>
        )}
        <button className="link-btn danger" onClick={remove}>
          Delete
        </button>
      </div>
    </li>
  );
}

export default function AdminListings() {
  const [status, setStatus] = useState('pending');
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    setItems(null);
    setError('');
    api.get('/admin/properties', { params: { status } }).then((r) => setItems(r.data)).catch((e) => setError(errMsg(e)));
  }, [status]);

  const replace = (next) => setItems((list) => list.map((x) => (x._id === next._id ? next : x)).filter((x) => x.status === status));
  const drop = (id) => setItems((list) => list.filter((x) => x._id !== id));

  return (
    <>
      <div className="toolbar">
        <label className="inline">
          Show
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="pending">Awaiting review</option>
            <option value="approved">Live</option>
            <option value="rejected">Rejected</option>
            <option value="sold">Sold</option>
          </select>
        </label>
      </div>
      {error && <p className="alert alert-error">{error}</p>}
      {items === null && !error && <p className="muted">Loading…</p>}
      {items?.length === 0 && <p className="muted">No listings in this state.</p>}
      <ul className="rows">
        {items?.map((p) => (
          <Row key={p._id} p={p} onChange={replace} onDelete={drop} onError={setError} />
        ))}
      </ul>
    </>
  );
}
