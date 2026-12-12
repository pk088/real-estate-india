import { useEffect, useState } from 'react';
import api, { errMsg } from '../../api';
import StatusBadge from '../../components/StatusBadge.jsx';
import { formatDate, formatRupees } from '../../utils';

export default function AdminDeals() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/deals').then((r) => setItems(r.data)).catch((e) => setError(errMsg(e)));
  }, []);

  async function mark(deal, status) {
    try {
      const { data } = await api.patch(`/admin/deals/${deal._id}/commission`, { status });
      setItems((list) => list.map((d) => (d._id === deal._id ? { ...d, ...data } : d)));
    } catch (e) {
      setError(errMsg(e));
    }
  }

  const owed = (items || []).filter((d) => d.commissionStatus === 'pending').reduce((sum, d) => sum + d.commissionAmount, 0);

  return (
    <>
      {error && <p className="alert alert-error">{error}</p>}
      {items === null && !error && <p className="muted">Loading…</p>}
      {items?.length === 0 && <p className="muted">No deals recorded yet. Close an enquiry from the Enquiries tab to add one.</p>}
      {items?.length > 0 && <p>Commission still to collect: <strong>{formatRupees(owed)}</strong></p>}
      <div className="table-wrap">
        {items?.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>Property</th>
                <th>Seller (pays commission)</th>
                <th>Buyer</th>
                <th className="num">Sale price</th>
                <th className="num">Commission</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((d) => (
                <tr key={d._id}>
                  <td>
                    {d.property?.title || 'Deleted listing'}
                    <br />
                    <span className="muted small">{formatDate(d.createdAt)}</span>
                  </td>
                  <td>
                    {d.seller?.name}
                    <br />
                    <span className="muted small">{d.seller?.phone}</span>
                  </td>
                  <td>
                    {d.buyer?.name}
                    <br />
                    <span className="muted small">{d.buyer?.phone}</span>
                  </td>
                  <td className="num">{formatRupees(d.salePrice)}</td>
                  <td className="num">
                    {formatRupees(d.commissionAmount)}
                    <br />
                    <span className="muted small">{d.commissionPercent}%</span>
                  </td>
                  <td>
                    <StatusBadge status={d.commissionStatus === 'received' ? 'received' : 'pending'} />
                  </td>
                  <td>
                    {d.commissionStatus === 'pending' ? (
                      <button className="btn" onClick={() => mark(d, 'received')}>
                        Mark received
                      </button>
                    ) : (
                      <button className="link-btn" onClick={() => mark(d, 'pending')}>
                        Undo
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
