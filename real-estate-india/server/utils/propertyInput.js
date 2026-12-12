const { TYPES, UNITS, LAND_ZONES, FURNISHING } = require('../models/Property');
const { findContactDetail } = require('./contactFilter');
const LAND_TYPES = ['plot', 'land', 'agri_land'];
const BUILT_TYPES = ['flat', 'row_house'];

const str = (v) => String(v ?? '').trim();
const num = (v) => {
  if (v === undefined || v === null || String(v).trim() === '') return NaN;
  return Number(v);
};

/** Validates multipart form fields for creating or editing a listing. */
function parsePropertyBody(body) {
  const errors = [];
  const d = {};

  d.title = str(body.title);
  if (d.title.length < 5) errors.push('Title must be at least 5 characters');
  d.description = str(body.description);

  d.type = str(body.type);
  if (!TYPES.includes(d.type)) errors.push('Choose a property type');

  d.price = num(body.price);
  if (!(d.price > 0)) errors.push('Enter the asking price in rupees');

  d.areaValue = num(body.areaValue);
  if (!(d.areaValue > 0)) errors.push('Enter the property area');
  d.areaUnit = UNITS.includes(body.areaUnit) ? body.areaUnit : 'sqft';

  d.state = str(body.state);
  d.city = str(body.city);
  d.area = str(body.area);
  if (!d.state) errors.push('Choose a state');
  if (!d.city) errors.push('Enter the city');
  if (!d.area) errors.push('Enter the locality or area');
  d.address = str(body.address);
  d.pincode = str(body.pincode);
  if (d.pincode && !/^\d{6}$/.test(d.pincode)) errors.push('Pincode must be 6 digits');

  const lat = num(body.lat);
  const lng = num(body.lng);
  if (!(lat >= 6 && lat <= 38 && lng >= 68 && lng <= 98)) {
    errors.push('Pin the property location on the map (inside India)');
  } else {
    d.location = { type: 'Point', coordinates: [lng, lat] };
  }

  if (BUILT_TYPES.includes(d.type)) {
    d.bedrooms = num(body.bedrooms);
    if (!(d.bedrooms >= 1 && d.bedrooms <= 20)) errors.push('Enter the number of bedrooms');
    const bathrooms = num(body.bathrooms);
    if (Number.isFinite(bathrooms)) d.bathrooms = bathrooms;
    d.floor = str(body.floor);
    if (FURNISHING.includes(body.furnishing)) d.furnishing = body.furnishing;
  }
  if (LAND_TYPES.includes(d.type)) {
    d.surveyNumber = str(body.surveyNumber);
    if (LAND_ZONES.includes(body.landZone)) d.landZone = body.landZone;
  }

    const FIELDS = { title: 'title', description: 'description', address: 'address', floor: 'floor', surveyNumber: 'survey number' };
  for (const [key, label] of Object.entries(FIELDS)) {
    const found = findContactDetail(d[key]);
    if (found) {
      errors.unshift(`Remove ${found} from the ${label}. Buyers contact you through our team, so contact details are not allowed in listings.`);
      break;
    }
  }

  return { data: d, errors };
}

module.exports = { parsePropertyBody };
