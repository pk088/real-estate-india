// Demo provider with static data so the "partner listings" flow works without a paid API.
// Replace with a real provider by setting EXTERNAL_PROVIDER=rapidapi (see rapidapi.js).

const img = (seed) => ({ url: `https://picsum.photos/seed/${seed}/900/600` });

const DATA = [
  { id: '1', title: '2 BHK apartment near Kharadi IT Park', type: 'flat', price: 7800000, areaValue: 880, areaUnit: 'sqft', bedrooms: 2, state: 'Maharashtra', city: 'Pune', area: 'Kharadi', lng: 73.9415, lat: 18.5515 },
  { id: '2', title: 'NA plot in Wagholi, ready for construction', type: 'plot', price: 3200000, areaValue: 1500, areaUnit: 'sqft', state: 'Maharashtra', city: 'Pune', area: 'Wagholi', lng: 73.9792, lat: 18.5808 },
  { id: '3', title: '3 BHK flat in Powai with lake view', type: 'flat', price: 24500000, areaValue: 1180, areaUnit: 'sqft', bedrooms: 3, state: 'Maharashtra', city: 'Mumbai', area: 'Powai', lng: 72.9051, lat: 19.1176 },
  { id: '4', title: 'Farm land with borewell, Igatpuri road', type: 'agri_land', price: 4500000, areaValue: 2, areaUnit: 'acre', state: 'Maharashtra', city: 'Nashik', area: 'Igatpuri', lng: 73.5617, lat: 19.6958 },
  { id: '5', title: '2 BHK flat in Vaishali Nagar', type: 'flat', price: 5200000, areaValue: 950, areaUnit: 'sqft', bedrooms: 2, state: 'Rajasthan', city: 'Jaipur', area: 'Vaishali Nagar', lng: 75.7433, lat: 26.9124 },
  { id: '6', title: 'Row house in Whitefield gated community', type: 'row_house', price: 16500000, areaValue: 1800, areaUnit: 'sqft', bedrooms: 3, state: 'Karnataka', city: 'Bengaluru', area: 'Whitefield', lng: 77.7500, lat: 12.9698 },
  { id: '7', title: 'Residential plot in Sanand', type: 'plot', price: 2800000, areaValue: 2000, areaUnit: 'sqft', state: 'Gujarat', city: 'Ahmedabad', area: 'Sanand', lng: 72.3809, lat: 22.9926 },
  { id: '8', title: 'Agricultural land near Hingna', type: 'agri_land', price: 1800000, areaValue: 1, areaUnit: 'acre', state: 'Maharashtra', city: 'Nagpur', area: 'Hingna', lng: 78.9983, lat: 21.0911 },
].map((r) => ({
  id: r.id,
  provider: 'mock',
  external: true,
  title: r.title,
  type: r.type,
  price: r.price,
  areaValue: r.areaValue,
  areaUnit: r.areaUnit,
  bedrooms: r.bedrooms,
  state: r.state,
  city: r.city,
  area: r.area,
  description: 'Sample partner listing for demonstration. Connect a real provider to show live data.',
  location: { type: 'Point', coordinates: [r.lng, r.lat] },
  photos: [img('mock' + r.id)],
  sourceUrl: null,
}));

const has = (value, needle) => !needle || String(value || '').toLowerCase().includes(String(needle).toLowerCase());

async function search(q) {
  const types = q.type ? String(q.type).split(',') : null;
  const min = Number(q.minPrice) || 0;
  const max = Number(q.maxPrice) || Infinity;
  return DATA.filter(
    (d) =>
      has(d.state, q.state) &&
      has(d.city, q.city) &&
      has(d.area, q.area) &&
      (!types || types.includes(d.type)) &&
      d.price >= min &&
      d.price <= max &&
      (!q.q || [d.title, d.city, d.area].some((v) => has(v, q.q)))
  );
}

async function getById(id) {
  return DATA.find((d) => d.id === String(id)) || null;
}

module.exports = { search, getById };
