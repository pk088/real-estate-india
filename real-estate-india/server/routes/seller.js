const router = require('express').Router();
const mongoose = require('mongoose');
const Property = require('../models/Property');
const User = require('../models/User');
const upload = require('../middleware/upload');
const { protect, allow } = require('../middleware/auth');
const { saveImage, deleteImage } = require('../services/imageStorage');
const { parsePropertyBody } = require('../utils/propertyInput');

const MAX_PHOTOS = 8;

router.use(protect, allow('seller'));

const own = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404).json({ message: 'Property not found' });
    return null;
  }
  const property = await Property.findOne({ _id: req.params.id, seller: req.user._id });
  if (!property) res.status(404).json({ message: 'Property not found' });
  return property;
};

router.get('/properties', async (req, res, next) => {
  try {
    res.json(await Property.find({ seller: req.user._id }).sort({ createdAt: -1 }).lean());
  } catch (e) {
    next(e);
  }
});

router.get('/properties/:id', async (req, res, next) => {
  try {
    const property = await own(req, res);
    if (property) res.json(property);
  } catch (e) {
    next(e);
  }
});

router.post('/properties', upload.array('photos', MAX_PHOTOS), async (req, res, next) => {
  try {
    const { data, errors } = parsePropertyBody(req.body);
    if (errors.length) return res.status(400).json({ message: errors[0], errors });
    if (!req.files || !req.files.length) return res.status(400).json({ message: 'Add at least one photo' });

    const photos = await Promise.all(req.files.map(saveImage));
    const property = await Property.create({ ...data, seller: req.user._id, photos, status: 'pending' });
    res.status(201).json(property);
  } catch (e) {
    next(e);
  }
});

router.put('/properties/:id', upload.array('photos', MAX_PHOTOS), async (req, res, next) => {
  try {
    const property = await own(req, res);
    if (!property) return;
    if (property.status === 'sold') return res.status(400).json({ message: 'A sold property cannot be edited' });

    const { data, errors } = parsePropertyBody(req.body);
    if (errors.length) return res.status(400).json({ message: errors[0], errors });

    let keep = [];
    try {
      keep = JSON.parse(req.body.keepPhotos || '[]');
    } catch (e) {
      return res.status(400).json({ message: 'Invalid photo list' });
    }
    const kept = property.photos.filter((p) => keep.includes(p.publicId));
    const removed = property.photos.filter((p) => !keep.includes(p.publicId));
    if (kept.length + (req.files || []).length === 0) return res.status(400).json({ message: 'Keep or add at least one photo' });
    if (kept.length + (req.files || []).length > MAX_PHOTOS) {
      return res.status(400).json({ message: `You can have up to ${MAX_PHOTOS} photos` });
    }

    const added = await Promise.all((req.files || []).map(saveImage));
    property.set({ ...data, photos: [...kept, ...added] });
    // Any edit goes back to the admin for review.
    property.status = 'pending';
    property.rejectionReason = undefined;
    await property.save();

    await Promise.all(removed.map((p) => deleteImage(p.publicId)));
    res.json(property);
  } catch (e) {
    next(e);
  }
});

router.delete('/properties/:id', async (req, res, next) => {
  try {
    const property = await own(req, res);
    if (!property) return;
    await Promise.all(property.photos.map((p) => deleteImage(p.publicId)));
    await User.updateMany({ favourites: property._id }, { $pull: { favourites: property._id } });
    await property.deleteOne();
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
