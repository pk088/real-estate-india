import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { errMsg } from '../api';
import MapView from '../components/MapView.jsx';
import PropertyCard from '../components/PropertyCard.jsx';
import { STATES, TYPE_LABELS, geocode } from '../utils';

const lakh = (v) => (v ? String(Number(v) / 1e5) : '');

function fromParams(sp) {
  return {
    state: sp.get('state') || '',
    city: sp.get('city') || '',
    area: sp.get('area') || '',
    q: sp.get('q') || '',
    types: sp.get('type') ? sp.get('type').split(',') : [],
    minLakh: lakh(sp.get('minPrice')),
    maxLakh: lakh(sp.get('maxPrice')),
    minArea: sp.get('minArea') || '',
    maxArea: sp.get('maxArea') || '',
    bedrooms: sp.get('bedrooms') || '',
    near: sp.get('near') || '',
    radiusKm: sp.get('radiusKm') || '10',
    sort: sp.get('sort') || 'newest',
  };
}

export default function Search() {
  const [sp, setSp] = useSearchParams();
  const [f, setF] = useState(() => fromParams(sp));
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1, external: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [view, setView] = useState('list');

  useEffect(() => {
    setF(fromParams(sp));
    setLoading(true);
    setError('');
    api
      .get('/properties', { params: Object.fromEntries(sp) })
      .then((r) => setData(r.data))
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  }, [sp]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const toggleType = (t) => setF({ ...f, types: f.types.includes(t) ? f.types.filter((x) => x !== t) : [...f.types, t] });

  async function apply(e) {
    e.preventDefault();
    const p = new URLSearchParams();
    if (f.state) p.set('state', f.state);
    if (f.city.trim()) p.set('city', f.city.trim());
    if (f.area.trim()) p.set('area', f.area.trim());
    if (f.q.trim()) p.set('q', f.q.trim());
    if (f.types.length) p.set('type', f.types.join(','));
    if (f.minLakh) p.set('minPrice', Math.round(Number(f.minLakh) * 1e5));
    if (f.maxLakh) p.set('maxPrice', Math.round(Number(f.maxLakh) * 1e5));
    if (f.minArea) p.set('minArea', f.minArea);
    if (f.maxArea) p.set('maxArea', f.maxArea);
    if (f.bedrooms) p.set('bedrooms', f.bedrooms);
    if (f.sort !== 'newest') p.set('sort', f.sort);

    if (f.near.trim()) {
      try {
        const [place] = await geocode(`${f.near.trim()}, India`);
        if (!place) return setError('We could not find that place. Try a nearby town or landmark.');
        p.set('lat', place.lat);
        p.set('lng', place.lng);
        p.set('radiusKm', f.radiusKm || '10');
        p.set('near', f.near.trim());
      } catch (err) {
        return setError('Place search is unavailable right now. Try again in a moment.');
      }
    }
    setSp(p);
  }

  function reset() {
    setSp({});
  }

  function goToPage(n) {
    const p = new URLSearchParams(sp);
    p.set('page', n);
    setSp(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const everything = [...data.items, ...data.external];

  return (
    <div className="container page search-layout">
      <form className="filters" onSubmit={apply}>
        <h2>Filters</h2>

        <label>
          State
          <select value={f.state} onChange={set('state')}>
            <option value="">Any state</option>
            {STATES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          City
          <input value={f.city} onChange={set('city')} placeholder="e.g. Pune" />
        </label>
        <label>
          Locality
          <input value={f.area} onChange={set('area')} placeholder="e.g. Baner" />
        </label>

        <fieldset>
          <legend>Property type</legend>
          {Object.entries(TYPE_LABELS).map(([k, v]) => (
            <label key={k} className="check">
              <input type="checkbox" checked={f.types.includes(k)} onChange={() => toggleType(k)} />
              {v}
            </label>
          ))}
        </fieldset>

        <fieldset>
          <legend>Price (₹ lakh)</legend>
          <div className="pair">
            <input type="number" min="0" value={f.minLakh} onChange={set('minLakh')} placeholder="Min" aria-label="Minimum price in lakh" />
            <input type="number" min="0" value={f.maxLakh} onChange={set('maxLakh')} placeholder="Max" aria-label="Maximum price in lakh" />
          </div>
          <p className="muted small">100 lakh = 1 crore</p>
        </fieldset>

        <fieldset>
          <legend>Area (sq ft)</legend>
          <div className="pair">
            <input type="number" min="0" value={f.minArea} onChange={set('minArea')} placeholder="Min" aria-label="Minimum area in square feet" />
            <input type="number" min="0" value={f.maxArea} onChange={set('maxArea')} placeholder="Max" aria-label="Maximum area in square feet" />
          </div>
          <p className="muted small">1 acre = 43,560 sq ft</p>
        </fieldset>

        <label>
          Bedrooms
          <select value={f.bedrooms} onChange={set('bedrooms')}>
            <option value="">Any</option>
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={n}>
                {n}+ BHK
              </option>
            ))}
          </select>
        </label>

        <fieldset>
          <legend>Near a place</legend>
          <input value={f.near} onChange={set('near')} placeholder="Landmark or town" aria-label="Near this place" />
          <select value={f.radiusKm} onChange={set('radiusKm')} aria-label="Search radius">
            {[2, 5, 10, 25, 50, 100].map((r) => (
              <option key={r} value={r}>
                Within {r} km
              </option>
            ))}
          </select>
        </fieldset>

        <label>
          Sort by
          <select value={f.sort} onChange={set('sort')}>
            <option value="newest">Newest first</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
            <option value="area_desc">Largest area</option>
          </select>
        </label>

        <button className="btn btn-primary">Show results</button>
        <button type="button" className="btn btn-quiet" onClick={reset}>
          Clear filters
        </button>
      </form>

      <section className="results">
        <div className="results-head">
          <p>
            <strong>{data.total}</strong> {data.total === 1 ? 'property' : 'properties'} found
            {sp.get('near') ? <> within {sp.get('radiusKm')} km of {sp.get('near')}</> : null}
          </p>
          <div className="seg" role="group" aria-label="Result view">
            <button className={view === 'list' ? 'is-on' : ''} onClick={() => setView('list')} aria-pressed={view === 'list'}>
              List
            </button>
            <button className={view === 'map' ? 'is-on' : ''} onClick={() => setView('map')} aria-pressed={view === 'map'}>
              Map
            </button>
          </div>
        </div>

        {error && <p className="alert alert-error">{error}</p>}
        {loading && <p className="muted">Loading properties…</p>}

        {!loading && !error && everything.length === 0 && (
          <div className="empty">
            <h3>No properties match these filters</h3>
            <p className="muted">Try a wider price range, a larger search radius, or remove the locality.</p>
            <button className="btn" onClick={reset}>
              Clear filters
            </button>
          </div>
        )}

        {!loading && everything.length > 0 && view === 'map' && <MapView items={everything} />}

        {!loading && view === 'list' && (
          <>
            {data.items.length > 0 && (
              <div className="grid">
                {data.items.map((p) => (
                  <PropertyCard key={p._id} property={p} />
                ))}
              </div>
            )}

            {data.pages > 1 && (
              <div className="pager">
                <button className="btn" disabled={data.page <= 1} onClick={() => goToPage(data.page - 1)}>
                  Previous
                </button>
                <span>
                  Page {data.page} of {data.pages}
                </span>
                <button className="btn" disabled={data.page >= data.pages} onClick={() => goToPage(data.page + 1)}>
                  Next
                </button>
              </div>
            )}

            {data.external.length > 0 && (
              <>
                <h2 className="partner-head">More from our partners</h2>
                <div className="grid">
                  {data.external.map((p) => (
                    <PropertyCard key={`${p.provider}:${p.id}`} property={p} />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </section>
    </div>
  );
}
