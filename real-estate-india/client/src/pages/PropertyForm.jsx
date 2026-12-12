import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api';
import LocationPicker from '../components/LocationPicker.jsx';
import {
  BUILT_TYPES, FURNISHING_LABELS, LAND_TYPES, STATES, TYPE_LABELS, UNIT_LABELS, ZONE_LABELS,
} from '../utils';

const MAX_PHOTOS = 8;
const EMPTY = {
  title: '', description: '', type: 'flat', price: '', areaValue: '', areaUnit: 'sqft',
  bedrooms: '', bathrooms: '', floor: '', furnishing: '', surveyNumber: '', landZone: '',
  state: '', city: '', area: '', address: '', pincode: '',
};

export default function PropertyForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();

  const [f, setF] = useState(EMPTY);
  const [pin, setPin] = useState(null);
  const [existing, setExisting] = useState([]); // photos already saved
  const [files, setFiles] = useState([]); // new uploads
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(editing);

  useEffect(() => {
    if (!editing) return;
    api
      .get(`/seller/properties/${id}`)
      .then(({ data: p }) => {
        const next = { ...EMPTY };
        Object.keys(EMPTY).forEach((k) => {
          if (p[k] !== undefined && p[k] !== null) next[k] = String(p[k]);
        });
        setF(next);
        setPin({ lat: p.location.coordinates[1], lng: p.location.coordinates[0] });
        setExisting(p.photos || []);
      })
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  }, [id, editing]);

  const previews = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const isLand = LAND_TYPES.includes(f.type);
  const isBuilt = BUILT_TYPES.includes(f.type);
  const room = MAX_PHOTOS - existing.length - files.length;

  function addFiles(e) {
    const picked = Array.from(e.target.files);
    e.target.value = '';
    const tooBig = picked.find((p) => p.size > 5 * 1024 * 1024);
    if (tooBig) return setError(`“${tooBig.name}” is larger than 5 MB`);
    setError('');
    setFiles((cur) => [...cur, ...picked].slice(0, MAX_PHOTOS - existing.length));
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!pin) return setError('Pin the property location on the map');
    if (existing.length + files.length === 0) return setError('Add at least one photo');

    const body = new FormData();
    Object.entries(f).forEach(([k, v]) => v !== '' && body.append(k, v));
    body.append('lat', pin.lat);
    body.append('lng', pin.lng);
    if (editing) body.append('keepPhotos', JSON.stringify(existing.map((p) => p.publicId)));
    files.forEach((file) => body.append('photos', file));

    setBusy(true);
    try {
      if (editing) await api.put(`/seller/properties/${id}`, body);
      else await api.post('/seller/properties', body);
      navigate('/seller', { replace: true });
    } catch (err) {
      setError(errMsg(err));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p className="container page muted">Loading…</p>;

  return (
    <div className="container page narrow-wide">
      <Link to="/seller" className="back">
        Back to my listings
      </Link>
      <h1>{editing ? 'Edit property' : 'Sell a property'}</h1>
      {editing && <p className="muted">After you save, the listing goes back to our team for review.</p>}

      <form className="form" onSubmit={submit}>
        {error && <p className="alert alert-error">{error}</p>}

        <fieldset>
          <legend>Property</legend>
          <label>
            Type
            <select value={f.type} onChange={set('type')}>
              {Object.entries(TYPE_LABELS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label>
            Title
            <input value={f.title} onChange={set('title')} placeholder="e.g. 2 BHK flat near Baner High Street" maxLength="140" required />
          </label>
          <label>
            Description
            <textarea rows="5" value={f.description} onChange={set('description')} maxLength="4000" placeholder="Road access, water, legal status, nearby landmarks, what is included…" />
          </label>
        </fieldset>

        <fieldset>
          <legend>Price and size</legend>
          <div className="pair">
            <label>
              Asking price (₹)
              <input type="number" min="1" value={f.price} onChange={set('price')} required />
            </label>
            <label>
              Area
              <div className="pair tight">
                <input type="number" min="0" step="any" value={f.areaValue} onChange={set('areaValue')} aria-label="Area" required />
                <select value={f.areaUnit} onChange={set('areaUnit')} aria-label="Area unit">
                  {Object.entries(UNIT_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
            </label>
          </div>

          {isBuilt && (
            <div className="pair">
              <label>
                Bedrooms
                <input type="number" min="1" max="20" value={f.bedrooms} onChange={set('bedrooms')} required />
              </label>
              <label>
                Bathrooms
                <input type="number" min="0" max="20" value={f.bathrooms} onChange={set('bathrooms')} />
              </label>
              <label>
                Floor
                <input value={f.floor} onChange={set('floor')} placeholder="e.g. 4 of 12" />
              </label>
              <label>
                Furnishing
                <select value={f.furnishing} onChange={set('furnishing')}>
                  <option value="">Not specified</option>
                  {Object.entries(FURNISHING_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}

          {isLand && (
            <div className="pair">
              <label>
                Land zone
                <select value={f.landZone} onChange={set('landZone')}>
                  <option value="">Not specified</option>
                  {Object.entries(ZONE_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Survey / gat number
                <input value={f.surveyNumber} onChange={set('surveyNumber')} placeholder="e.g. 84/2" />
              </label>
            </div>
          )}
        </fieldset>

        <fieldset>
          <legend>Location</legend>
          <div className="pair">
            <label>
              State
              <select value={f.state} onChange={set('state')} required>
                <option value="">Choose a state</option>
                {STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label>
              City
              <input value={f.city} onChange={set('city')} required />
            </label>
            <label>
              Locality or village
              <input value={f.area} onChange={set('area')} required />
            </label>
            <label>
              Pincode
              <input value={f.pincode} onChange={set('pincode')} inputMode="numeric" maxLength="6" />
            </label>
          </div>
          <label>
           Full address (only our team sees this)
            <input value={f.address} onChange={set('address')} placeholder="Street, landmark" />
            <span className="muted small">Do not add phone numbers, emails or links anywhere in the listing. Buyers contact you through us.</span>
          </label>
          <LocationPicker value={pin} onChange={setPin} />
        </fieldset>

        <fieldset>
          <legend>Photos</legend>
          <p className="muted small">Up to {MAX_PHOTOS} photos, JPG, PNG or WebP, 5 MB each. The first photo is the cover.</p>
          <div className="photo-grid">
            {existing.map((p) => (
              <figure key={p.publicId}>
                <img src={p.url} alt="" />
                <button type="button" onClick={() => setExisting(existing.filter((x) => x.publicId !== p.publicId))}>
                  Remove
                </button>
              </figure>
            ))}
            {previews.map((src, i) => (
              <figure key={src}>
                <img src={src} alt="" />
                <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))}>
                  Remove
                </button>
              </figure>
            ))}
          </div>
          {room > 0 && (
            <label className="btn upload">
              Add photos
              <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={addFiles} hidden />
            </label>
          )}
        </fieldset>

        <div className="form-actions">
          <button className="btn btn-primary btn-lg" disabled={busy}>
            {busy ? 'Saving…' : editing ? 'Save and send for review' : 'Submit for review'}
          </button>
          <Link className="btn btn-quiet" to="/seller">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
