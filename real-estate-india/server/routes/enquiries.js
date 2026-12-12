const router = require('express').Router();
const mongoose = require('mongoose');
const Enquiry = require('../models/Enquiry');
const Property = require('../models/Property');
const { protect, allow } = require('../middleware/auth');

// Buyers never contact sellers directly. An enquiry goes to the admin, who handles both sides.
router.use(protect, allow('buyer', 'seller'));

router.post('/', async (req, res, next) => {
  try {
    const message = String(req.body.message || '').trim().slice(0, 1000);
    const phone = String(req.body.phone || req.user.phone || '').replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(phone)) return res.status(400).json({ message: 'Enter a valid 10-digit mobile number' });

    const doc = { buyer: req.user._id, message, phone };

    if (req.body.propertyId) {
      if (!mongoose.isValidObjectId(req.body.propertyId)) return res.status(404).json({ message: 'Property not found' });
      const property = await Property.findOne({ _id: req.body.propertyId, status: 'approved' });
      if (!property) return res.status(404).json({ message: 'This property is no longer available' });
      if (String(property.seller) === String(req.user._id)) {
        return res.status(400).json({ message: 'You cannot enquire about your own listing' });
      }
      const open = await Enquiry.exists({
        buyer: req.user._id,
        property: property._id,
        status: { $in: ['new', 'contacted', 'visit_scheduled'] },
      });
      if (open) return res.status(409).json({ message: 'You already have an open enquiry for this property' });
      doc.property = property._id;
    } else if (req.body.external && req.body.external.id) {
      const e = req.body.external;
      doc.external = {
        provider: String(e.provider || '').slice(0, 40),
        id: String(e.id).slice(0, 80),
        title: String(e.title || '').slice(0, 200),
        url: String(e.url || '').slice(0, 500),
      };
    } else {
      return res.status(400).json({ message: 'Choose a property to enquire about' });
    }

    const enquiry = await Enquiry.create(doc);
    res.status(201).json({ id: enquiry._id, status: enquiry.status });
  } catch (e) {
    next(e);
  }
});

router.get('/mine', async (req, res, next) => {
  try {
    const items = await Enquiry.find({ buyer: req.user._id })
      .select('-adminNotes')
      .populate('property', 'title city area price status photos')
      .sort({ createdAt: -1 })
      .lean();
    res.json(items);
  } catch (e) {
    next(e);
  }
});

module.exports = router;
