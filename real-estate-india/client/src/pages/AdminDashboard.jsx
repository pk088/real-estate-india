import { useState } from 'react';
import AdminOverview from './admin/AdminOverview.jsx';
import AdminListings from './admin/AdminListings.jsx';
import AdminEnquiries from './admin/AdminEnquiries.jsx';
import AdminDeals from './admin/AdminDeals.jsx';

const TABS = [
  ['overview', 'Overview'],
  ['listings', 'Listings'],
  ['enquiries', 'Enquiries'],
  ['deals', 'Deals and commission'],
];

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  return (
    <div className="container page">
      <h1>Admin</h1>
      <div className="tabs" role="tablist">
        {TABS.map(([key, label]) => (
          <button key={key} role="tab" aria-selected={tab === key} className={tab === key ? 'is-on' : ''} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'overview' && <AdminOverview goTo={setTab} />}
      {tab === 'listings' && <AdminListings />}
      {tab === 'enquiries' && <AdminEnquiries />}
      {tab === 'deals' && <AdminDeals />}
    </div>
  );
}
