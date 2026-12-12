import { Link } from 'react-router-dom';
import FavouriteButton from './FavouriteButton.jsx';
import { BUILT_TYPES, TYPE_LABELS, formatArea, formatPrice, locationLine } from '../utils';

export default function PropertyCard({ property: p }) {
  const external = Boolean(p.external);
  const to = external
    ? `/external/${p.provider}/${encodeURIComponent(p.id)}`
    : `/property/${p._id}`;
  const photo = p.photos?.[0]?.url;

  return (
    <article className="card">
      <Link to={to} state={external ? { listing: p } : undefined} className="card-link">
        <div className="card-photo">
          {photo ? <img src={photo} alt="" loading="lazy" /> : <div className="card-nophoto">No photo</div>}
          <span className="tag">{TYPE_LABELS[p.type] || p.type}</span>
          {external && <span className="tag tag-partner">Partner listing</span>}
        </div>
        <div className="card-body">
          <p className="price">{formatPrice(p.price)}</p>
          <h3 className="card-title">{p.title}</h3>
          <p className="muted">{locationLine(p)}</p>
          <p className="specs">
            <span>{formatArea(p.areaValue, p.areaUnit)}</span>
            {BUILT_TYPES.includes(p.type) && p.bedrooms ? <span>{p.bedrooms} BHK</span> : null}
            {p.landZone ? <span className="cap">{p.landZone === 'na' ? 'NA zone' : p.landZone}</span> : null}
          </p>
        </div>
      </Link>
      {!external && <FavouriteButton propertyId={p._id} className="card-fav" />}
    </article>
  );
}
