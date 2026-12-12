// Template for a real third-party listings API (for example one hosted on RapidAPI).
//
// Every provider uses its own query parameters and response shape, so two things
// below MUST be adapted to the API you subscribe to:
//   1. buildUrl()  - how our filters map to the provider's query string
//   2. normalize() - how one provider record maps to our listing shape
//
// Set RAPIDAPI_KEY, RAPIDAPI_HOST and RAPIDAPI_SEARCH_URL in server/.env,
// then set EXTERNAL_PROVIDER=rapidapi.

function configured() {
  return Boolean(process.env.RAPIDAPI_KEY && process.env.RAPIDAPI_HOST && process.env.RAPIDAPI_SEARCH_URL);
}

function buildUrl(q) {
  const url = new URL(process.env.RAPIDAPI_SEARCH_URL);
  // ADAPT these parameter names to your provider's documentation.
  if (q.city) url.searchParams.set('city', q.city);
  if (q.state) url.searchParams.set('state', q.state);
  if (q.area) url.searchParams.set('locality', q.area);
  if (q.minPrice) url.searchParams.set('min_price', q.minPrice);
  if (q.maxPrice) url.searchParams.set('max_price', q.maxPrice);
  return url;
}

function normalize(r) {
  // ADAPT these field names to your provider's response.
  const lat = Number(r.latitude ?? r.lat);
  const lng = Number(r.longitude ?? r.lng);
  return {
    id: String(r.id),
    provider: 'rapidapi',
    external: true,
    title: r.title || r.name || 'Property',
    type: r.type || 'flat', // must be one of: plot, land, agri_land, flat, row_house
    price: Number(r.price) || 0,
    areaValue: Number(r.area) || 0,
    areaUnit: 'sqft',
    bedrooms: r.bedrooms,
    state: r.state || '',
    city: r.city || '',
    area: r.locality || r.area_name || '',
    description: r.description || '',
    location: Number.isFinite(lat) && Number.isFinite(lng) ? { type: 'Point', coordinates: [lng, lat] } : undefined,
    photos: (r.images || r.photos || []).slice(0, 6).map((u) => ({ url: typeof u === 'string' ? u : u.url })),
    sourceUrl: r.url || null,
  };
}

async function search(q) {
  if (!configured()) return [];
  const res = await fetch(buildUrl(q), {
    headers: { 'x-rapidapi-key': process.env.RAPIDAPI_KEY, 'x-rapidapi-host': process.env.RAPIDAPI_HOST },
  });
  if (!res.ok) throw new Error(`Provider responded with ${res.status}`);
  const data = await res.json();
  const list = Array.isArray(data) ? data : data.results || data.data || data.properties || [];
  return list.map(normalize);
}

// Most providers have a separate detail endpoint. Implement it here if yours does.
// Until then the client reuses the listing it already received from search.
async function getById() {
  return null;
}

module.exports = { search, getById };
