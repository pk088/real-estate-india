const providers = {
  mock: require('./providers/mock'),
  rapidapi: require('./providers/rapidapi'),
};

function active() {
  return providers[String(process.env.EXTERNAL_PROVIDER || 'none').toLowerCase()] || null;
}

// External failures must never break local search, so errors become an empty list.
async function search(query) {
  const provider = active();
  if (!provider) return [];
  try {
    return await provider.search(query);
  } catch (e) {
    console.warn('External provider search failed:', e.message);
    return [];
  }
}

async function getById(providerName, id) {
  const provider = providers[providerName];
  if (!provider) return null;
  try {
    return await provider.getById(id);
  } catch (e) {
    return null;
  }
}

module.exports = { search, getById };
