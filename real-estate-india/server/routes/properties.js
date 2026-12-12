const router = require('express').Router();
const mongoose = require('mongoose');
const Property = require('../models/Property');
const external = require('../services/externalProvider');
const { buildFilter, sortOf } = require('../utils/propertyQuery');

// Never sent to buyers: who the seller is, and the exact street address.
const PRIVATE = '-seller -address';

// A link to the partner's own page would let buyers bypass us, so it stays on the server.
const publicExternal = (l) => {
  if (!l) return l;
  const { sourceUrl, ...rest } = l; // eslint-disable-line no-unused-vars
  return rest;
};

router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(30, Math.max(1, parseInt(req.query.limit, 10) || 12));
    const filter = buildFilter(req.query);

    const [items, total] = await Promise.all([
      Property.find(filter)
        .select(PRIVATE)
        .sort(sortOf(req.query.sort))
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Property.countDocuments(filter),
    ]);

    const partner = page === 1 && req.query.source !== 'local' ? await external.search(req.query) : [];
    res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)), external: partner.map(publicExternal) });
  } catch (e) {
    next(e);
  }
});

// Must stay above '/:id'.
router.get('/external/:provider/:id', async (req, res, next) => {
  try {
    const listing = await external.getById(req.params.provider, req.params.id);
    if (!listing) return res.status(404).json({ message: 'This partner listing is no longer available' });
    res.json(publicExternal(listing));
  } catch (e) {
    next(e);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Property not found' });
    const property = await Property.findOne({ _id: req.params.id, status: 'approved' }).select(PRIVATE).lean();
    if (!property) return res.status(404).json({ message: 'Property not found' });
    res.json(property);
  } catch (e) {
    next(e);
  }
});

module.exports = router;