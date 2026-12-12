const { TYPES } = require('../models/Property');

const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const num = (v) => {
  if (v === undefined || v === null || v === '') return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
};

/** Builds the Mongo filter for public search. Only approved listings are ever returned. */
function buildFilter(q) {
  const f = { status: 'approved' };

  if (q.type) {
    const types = String(q.type).split(',').filter((t) => TYPES.includes(t));
    if (types.length) f.type = { $in: types };
  }
  if (q.state) f.state = new RegExp(`^${escapeRegex(q.state)}$`, 'i');
  if (q.city) f.city = new RegExp(escapeRegex(q.city), 'i');
  if (q.area) f.area = new RegExp(escapeRegex(q.area), 'i');
  if (q.q) {
    const r = new RegExp(escapeRegex(q.q), 'i');
    f.$or = [{ title: r }, { area: r }, { city: r }, { address: r }, { pincode: r }];
  }

  const minPrice = num(q.minPrice);
  const maxPrice = num(q.maxPrice);
  if (minPrice !== undefined || maxPrice !== undefined) {
    f.price = {};
    if (minPrice !== undefined) f.price.$gte = minPrice;
    if (maxPrice !== undefined) f.price.$lte = maxPrice;
  }

  const minArea = num(q.minArea);
  const maxArea = num(q.maxArea);
  if (minArea !== undefined || maxArea !== undefined) {
    f.areaSqft = {};
    if (minArea !== undefined) f.areaSqft.$gte = minArea;
    if (maxArea !== undefined) f.areaSqft.$lte = maxArea;
  }

  const bedrooms = num(q.bedrooms);
  if (bedrooms !== undefined) f.bedrooms = { $gte: bedrooms };

  const lat = num(q.lat);
  const lng = num(q.lng);
  if (lat !== undefined && lng !== undefined) {
    const radiusKm = Math.min(Math.max(num(q.radiusKm) || 10, 1), 500);
    f.location = { $geoWithin: { $centerSphere: [[lng, lat], radiusKm / 6378.1] } };
  }
  return f;
}

function sortOf(key) {
  switch (key) {
    case 'price_asc':
      return { price: 1 };
    case 'price_desc':
      return { price: -1 };
    case 'area_desc':
      return { areaSqft: -1 };
    default:
      return { createdAt: -1 };
  }
}

module.exports = { buildFilter, sortOf };
