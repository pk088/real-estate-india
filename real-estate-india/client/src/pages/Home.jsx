import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import PropertyCard from '../components/PropertyCard.jsx';
import { STATES, TYPE_LABELS } from '../utils';

export default function Home() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ state: '', q: '', type: '' });
  const [latest, setLatest] = useState([]);

  useEffect(() => {
    api.get('/properties', { params: { limit: 6, source: 'local' } }).then((r) => setLatest(r.data.items)).catch(() => {});
  }, []);

  function submit(e) {
    e.preventDefault();
    const p = new URLSearchParams();
    Object.entries(form).forEach(([k, v]) => v && p.set(k, v));
    navigate(`/search?${p.toString()}`);
  }

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <h1>Find land, plots and homes in the place you want to live</h1>
          <p className="lead">
            Browse listings from owners across India. Filter by state, city and locality, see every property on a map, and
            tell us which one you want. Our team arranges the rest.
          </p>
          <form className="hero-search" onSubmit={submit}>
            <label>
              State
              <select value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })}>
                <option value="">Any state</option>
                {STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              City or locality
              <input value={form.q} onChange={(e) => setForm({ ...form, q: e.target.value })} placeholder="Pune, Baner, 411045…" />
            </label>
            <label>
              Property type
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="">All types</option>
                {Object.entries(TYPE_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <button className="btn btn-primary btn-lg">Search properties</button>
          </form>
        </div>
      </section>

      <section className="container section">
        <h2>Browse by type</h2>
        <div className="type-row">
          {Object.entries(TYPE_LABELS).map(([k, v]) => (
            <Link key={k} to={`/search?type=${k}`} className="type-chip">
              {v}
            </Link>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>Latest listings</h2>
          <Link to="/search">See all properties</Link>
        </div>
        {latest.length === 0 ? (
          <p className="muted">No listings yet. Sellers can add the first one from their account.</p>
        ) : (
          <div className="grid">
            {latest.map((p) => (
              <PropertyCard key={p._id} property={p} />
            ))}
          </div>
        )}
      </section>

      <section className="container section how">
        <h2>How buying works</h2>
        <ol className="steps">
          <li>
            <strong>Search and save</strong>
            <span>Filter by place, price and size. Save the properties you like.</span>
          </li>
          <li>
            <strong>Send an enquiry</strong>
            <span>Share your mobile number on the property page. Owner details stay private.</span>
          </li>
          <li>
            <strong>We connect you</strong>
            <span>Our team calls you, speaks to the seller and arranges the site visit and paperwork.</span>
          </li>
        </ol>
        <p>
          Own a property? <Link to="/register">Create a seller account</Link> and list it with photos, price and location.
        </p>
      </section>
    </>
  );
}
