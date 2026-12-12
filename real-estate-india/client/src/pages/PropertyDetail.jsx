import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import api, { errMsg } from '../api';
import { useAuth } from '../auth.jsx';
import FavouriteButton from '../components/FavouriteButton.jsx';
import {
  BUILT_TYPES, FURNISHING_LABELS, LAND_TYPES, TYPE_LABELS, ZONE_LABELS,
  formatArea, formatPrice, locationLine,
} from '../utils';

export default function PropertyDetail({ external = false }) {
  const params = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const [p, setP] = useState(external ? location.state?.listing || null : null);
  const [error, setError] = useState('');
  const [photo, setPhoto] = useState(0);

  const [phone, setPhone] = useState(user?.phone || '');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    setPhoto(0);
    setSent(false);
    setError('');
    if (external && location.state?.listing) return setP(location.state.listing);
    setP(null);
    const url = external ? `/properties/external/${params.provider}/${encodeURIComponent(params.extId)}` : `/properties/${params.id}`;
    api.get(url).then((r) => setP(r.data)).catch((e) => setError(errMsg(e)));
  }, [params.id, params.provider, params.extId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (user?.phone && !phone) setPhone(user.phone);
  }, [user]); // eslint-disable-line react-hooks/exhaustive-deps

  async function sendEnquiry(e) {
    e.preventDefault();
    setFormError('');
    setSending(true);
    try {
      const body = external
        ? { phone, message, external: { provider: p.provider, id: p.id, title: p.title, url: p.sourceUrl || '' } }
        : { phone, message, propertyId: p._id };
      await api.post('/enquiries', body);
      setSent(true);
    } catch (err) {
      setFormError(errMsg(err));
    } finally {
      setSending(false);
    }
  }

  if (error) {
    return (
      <div className="container page">
        <h1>Property not available</h1>
        <p className="muted">{error}</p>
        <Link className="btn btn-primary" to="/search">
          Back to search
        </Link>
      </div>
    );
  }
  if (!p) return <p className="container page muted">Loading property…</p>;

  const coords = p.location?.coordinates;
  const photos = p.photos || [];
  const isOwnerRole = user?.role === 'admin';

  return (
    <div className="container page detail">
      <Link to="/search" className="back">
        Back to results
      </Link>

      <div className="detail-grid">
        <div>
          <div className="gallery">
            {photos.length ? <img className="gallery-main" src={photos[photo]?.url} alt={p.title} /> : <div className="card-nophoto tall">No photos</div>}
            {photos.length > 1 && (
              <div className="thumbs">
                {photos.map((ph, i) => (
                  <button key={ph.url} className={i === photo ? 'is-on' : ''} onClick={() => setPhoto(i)} aria-label={`Show photo ${i + 1}`}>
                    <img src={ph.url} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="detail-head">
            <div>
              <span className="tag tag-inline">{TYPE_LABELS[p.type] || p.type}</span>
              {external && <span className="tag tag-inline tag-partner">Partner listing</span>}
              <h1>{p.title}</h1>
              <p className="muted">{locationLine(p)}{p.pincode ? ` – ${p.pincode}` : ''}</p>
            </div>
            <div className="detail-price">
              <p className="price big">{formatPrice(p.price)}</p>
              {!external && <FavouriteButton propertyId={p._id} />}
            </div>
          </div>

          <dl className="facts">
            <div><dt>Area</dt><dd>{formatArea(p.areaValue, p.areaUnit)}</dd></div>
            {BUILT_TYPES.includes(p.type) && p.bedrooms ? <div><dt>Bedrooms</dt><dd>{p.bedrooms}</dd></div> : null}
            {p.bathrooms ? <div><dt>Bathrooms</dt><dd>{p.bathrooms}</dd></div> : null}
            {p.floor ? <div><dt>Floor</dt><dd>{p.floor}</dd></div> : null}
            {p.furnishing ? <div><dt>Furnishing</dt><dd>{FURNISHING_LABELS[p.furnishing]}</dd></div> : null}
            {LAND_TYPES.includes(p.type) && p.landZone ? <div><dt>Land zone</dt><dd>{ZONE_LABELS[p.landZone]}</dd></div> : null}
            {LAND_TYPES.includes(p.type) && p.surveyNumber ? <div><dt>Survey number</dt><dd>{p.surveyNumber}</dd></div> : null}
            {p.areaSqft && p.areaUnit !== 'sqft' ? <div><dt>In square feet</dt><dd>{p.areaSqft.toLocaleString('en-IN')}</dd></div> : null}
          </dl>

          {p.description && (
            <section>
              <h2>About this property</h2>
              <p className="prewrap">{p.description}</p>
            </section>
          )}
          

          {coords && (
            <section>
              <h2>Location</h2>
              <MapContainer center={[coords[1], coords[0]]} zoom={14} style={{ height: 300 }} scrollWheelZoom={false} className="map">
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={[coords[1], coords[0]]} />
              </MapContainer>
            </section>
          )}
        </div>

        <aside className="enquiry">
          <h2>Interested in this property?</h2>
          <p className="muted">
            Send an enquiry and our team will call you, speak to the seller and arrange a visit. Seller details are not shown on the site.
          </p>

          {sent ? (
            <div className="alert alert-ok">
              <strong>Enquiry sent.</strong> We will call you on {phone}. Track it under <Link to="/enquiries">My enquiries</Link>.
            </div>
          ) : isOwnerRole ? (
            <p className="muted">Admin accounts cannot send enquiries.</p>
          ) : !user ? (
            <Link className="btn btn-primary btn-block" to="/login" state={{ from: location.pathname }}>
              Log in to send an enquiry
            </Link>
          ) : (
            <form onSubmit={sendEnquiry}>
              <label>
                Your mobile number
                <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="numeric" placeholder="10-digit number" required />
              </label>
              <label>
                Message (optional)
                <textarea rows="4" value={message} onChange={(e) => setMessage(e.target.value)} maxLength="1000" placeholder="Best time to call, budget, questions…" />
              </label>
              {formError && <p className="alert alert-error">{formError}</p>}
              <button className="btn btn-primary btn-block" disabled={sending}>
                {sending ? 'Sending…' : 'Send enquiry'}
              </button>
            </form>
          )}
          
        </aside>
      </div>
    </div>
  );
}
