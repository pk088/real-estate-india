import { useEffect, useState } from 'react';
import api, { errMsg } from '../../api';
import StatusBadge from '../../components/StatusBadge.jsx';
import { formatDate, formatPrice, locationLine } from '../../utils';

function Row({ e, onChange, onError }) {
  const [notes, setNotes] = useState(e.adminNotes || '');
  const [closing, setClosing] = useState(false);
  const [salePrice, setSalePrice] = useState(e.property?.price || '');
  const [pct, setPct] = useState(e.property?.commissionPercent ?? 2);

  const open = ['new', 'contacted', 'visit_scheduled'].includes(e.status);
  const commission = Math.round(Number(salePrice || 0) * Number(pct || 0)) / 100;

  async function patch(body) {
    try {
      const { data } = await api.patch(`/admin/enquiries/${e._id}`, body);
      onChange({ ...e, ...data });
    } catch (err) {
      onError(errMsg(err));
    }
  }

  async function closeDeal(ev) {
    ev.preventDefault();
    try {
      await api.post('/admin/deals', { enquiryId: e._id, salePrice: Number(salePrice), commissionPercent: Number(pct) });
      onChange({ ...e, status: 'closed_won', reload: true });
    } catch (err) {
      onError(errMsg(err));
    }
  }

  return (
    <li className="row row-top enquiry-row">
      <div className="row-main">
        <p>
          <strong>{e.property?.title || e.external?.title || 'Deleted listing'}</strong>{' '}
          {e.external?.provider && <span className="tag tag-inline tag-partner">Partner: {e.external.provider}</span>}
        </p>
        <p className="muted small">
          {e.property ? `${locationLine(e.property)} · ${formatPrice(e.property.price)} · ` : ''}Received {formatDate(e.createdAt)}
        </p>
        {e.message && <p className="quote">“{e.message}”</p>}
        <div className="contacts">
          <div>
            <p className="small muted">Buyer</p>
            <p>{e.buyer?.name}</p>
            <p className="small">Enquiry phone: {e.phone}</p>
            <p className="small">{e.buyer?.email}</p>
          </div>
          <div>
            <p className="small muted">Seller</p>
            {e.property?.seller ? (
              <>
                <p>{e.property.seller.name}</p>
                <p className="small">{e.property.seller.phone}</p>
                <p className="small">{e.property.seller.email}</p>
              </>
            ) : (
              <p className="small muted">Not available for partner listings</p>
            )}
          </div>
        </div>
        <label className="small">
          Internal notes
          <textarea rows="2" value={notes} onChange={(ev) => setNotes(ev.target.value)} onBlur={() => notes !== (e.adminNotes || '') && patch({ adminNotes: notes })} />
        </label>

        {closing && (
          <form className="close-deal" onSubmit={closeDeal}>
            <label>
              Final sale price (₹)
              <input type="number" min="1" value={salePrice} onChange={(ev) => setSalePrice(ev.target.value)} required />
            </label>
            <label>
              Commission %
              <input type="number" min="0" max="50" step="0.1" value={pct} onChange={(ev) => setPct(ev.target.value)} required />
            </label>
            <p className="small">Commission owed by the seller: <strong>₹{commission.toLocaleString('en-IN')}</strong></p>
            <div className="row-actions">
              <button className="btn btn-primary">Record deal</button>
              <button type="button" className="btn btn-quiet" onClick={() => setClosing(false)}>
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
      <div className="row-actions col">
        <StatusBadge status={e.status} />
        {open && (
          <select value={e.status} onChange={(ev) => patch({ status: ev.target.value })} aria-label="Change status">
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="visit_scheduled">Visit scheduled</option>
            <option value="closed_lost">Closed without deal</option>
          </select>
        )}
        {open && e.property && !closing && (
          <button className="btn btn-primary" onClick={() => setClosing(true)}>
            Close deal
          </button>
        )}
      </div>
    </li>
  );
}

export default function AdminEnquiries() {
  const [status, setStatus] = useState('');
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  const load = () => {
    setError('');
    api.get('/admin/enquiries', { params: status ? { status } : {} }).then((r) => setItems(r.data)).catch((e) => setError(errMsg(e)));
  };
  useEffect(() => {
    setItems(null);
    load();
  }, [status]); // eslint-disable-line react-hooks/exhaustive-deps

  const change = (next) => {
    // Closing a deal changes other enquiries on the same property too, so reload the list.
    if (next.reload) return load();
    setItems((list) => list.map((x) => (x._id === next._id ? { ...x, ...next } : x)));
  };

  return (
    <>
      <div className="toolbar">
        <label className="inline">
          Show
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All enquiries</option>
            <option value="new">New</option>
            <option value="contacted">Contacted</option>
            <option value="visit_scheduled">Visit scheduled</option>
            <option value="closed_won">Deal closed</option>
            <option value="closed_lost">Closed without deal</option>
          </select>
        </label>
      </div>
      {error && <p className="alert alert-error">{error}</p>}
      {items === null && !error && <p className="muted">Loading…</p>}
      {items?.length === 0 && <p className="muted">No enquiries here.</p>}
      <ul className="rows">
        {items?.map((e) => (
          <Row key={e._id} e={e} onChange={change} onError={setError} />
        ))}
      </ul>
    </>
  );
}
