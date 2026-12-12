import { useEffect, useState } from 'react';
import api, { errMsg } from '../../api';
import { formatRupees } from '../../utils';

export default function AdminOverview({ goTo }) {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/admin/stats').then((r) => setS(r.data)).catch((e) => setError(errMsg(e)));
  }, []);

  if (error) return <p className="alert alert-error">{error}</p>;
  if (!s) return <p className="muted">Loading…</p>;

  const items = [
    ['Listings waiting for review', s.pendingListings, 'listings'],
    ['New enquiries', s.newEnquiries, 'enquiries'],
    ['Live listings', s.liveListings],
    ['Sold properties', s.soldListings],
    ['Commission to collect', formatRupees(s.commissionPending), 'deals'],
    ['Commission received', formatRupees(s.commissionReceived), 'deals'],
  ];

  return (
    <div className="stats">
      {items.map(([label, value, tab]) => (
        <div key={label} className="stat">
          <p className="stat-value">{value}</p>
          <p className="muted">{label}</p>
          {tab && (
            <button className="link-btn" onClick={() => goTo(tab)}>
              Open
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
