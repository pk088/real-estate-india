export const TYPE_LABELS = {
  plot: 'Plot',
  land: 'Land',
  agri_land: 'Agricultural land',
  flat: 'Flat',
  row_house: 'Row house',
};
export const LAND_TYPES = ['plot', 'land', 'agri_land'];
export const BUILT_TYPES = ['flat', 'row_house'];

export const UNIT_LABELS = { sqft: 'sq ft', sqm: 'sq m', guntha: 'guntha', acre: 'acre', hectare: 'hectare' };
export const ZONE_LABELS = { residential: 'Residential', commercial: 'Commercial', agricultural: 'Agricultural', industrial: 'Industrial', na: 'NA (non-agricultural)' };
export const FURNISHING_LABELS = { unfurnished: 'Unfurnished', semi: 'Semi-furnished', furnished: 'Furnished' };

export const STATUS_LABELS = {
  pending: 'Awaiting review',
  approved: 'Live',
  rejected: 'Rejected',
  sold: 'Sold',
  new: 'New',
  contacted: 'Contacted',
  visit_scheduled: 'Visit scheduled',
  closed_won: 'Deal closed',
  closed_lost: 'Closed without deal',
  received: 'Received',
};

export const STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana',
  'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi',
  'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
];

const trim = (v) => Number(v.toFixed(2)).toString();

/** 4500000 -> "₹45 Lakh", 25000000 -> "₹2.5 Cr" */
export function formatPrice(n) {
  const v = Number(n) || 0;
  if (v >= 1e7) return `₹${trim(v / 1e7)} Cr`;
  if (v >= 1e5) return `₹${trim(v / 1e5)} Lakh`;
  return `₹${v.toLocaleString('en-IN')}`;
}

export const formatRupees = (n) => `₹${(Number(n) || 0).toLocaleString('en-IN')}`;

export const formatArea = (value, unit) => `${Number(value).toLocaleString('en-IN')} ${UNIT_LABELS[unit] || unit || ''}`.trim();

export const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const locationLine = (p) => [p.area, p.city, p.state].filter(Boolean).join(', ');

/** Looks up places in India with OpenStreetMap Nominatim (free; keep usage light). */
export async function geocode(query) {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&countrycodes=in&q=${encodeURIComponent(query)}`;
  const res = await fetch(url, { headers: { 'Accept-Language': 'en' } });
  if (!res.ok) throw new Error('Place lookup failed');
  const rows = await res.json();
  return rows.map((r) => ({ label: r.display_name, lat: Number(r.lat), lng: Number(r.lon) }));
}
