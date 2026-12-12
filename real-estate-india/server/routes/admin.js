const router = require('express').Router();
const mongoose = require('mongoose');
const Property = require('../models/Property');
const Enquiry = require('../models/Enquiry');
const Deal = require('../models/Deal');
const User = require('../models/User');
const { protect, allow } = require('../middleware/auth');
const { deleteImage } = require('../services/imageStorage');

router.use(protect, allow('admin'));

const validId = (req, res) => {
  if (mongoose.isValidObjectId(req.params.id)) return true;
  res.status(404).json({ message: 'Not found' });
  return false;
};

router.get('/stats', async (req, res, next) => {
  try {
    const [pending, approved, sold, newEnquiries, users, commission] = await Promise.all([
      Property.countDocuments({ status: 'pending' }),
      Property.countDocuments({ status: 'approved' }),
      Property.countDocuments({ status: 'sold' }),
      Enquiry.countDocuments({ status: 'new' }),
      User.countDocuments({ role: { $ne: 'admin' } }),
      Deal.aggregate([{ $group: { _id: '$commissionStatus', total: { $sum: '$commissionAmount' }, count: { $sum: 1 } } }]),
    ]);
    const by = (s) => commission.find((c) => c._id === s) || { total: 0, count: 0 };
    res.json({
      pendingListings: pending,
      liveListings: approved,
      soldListings: sold,
      newEnquiries,
      users,
      commissionPending: by('pending').total,
      commissionReceived: by('received').total,
      deals: by('pending').count + by('received').count,
    });
  } catch (e) {
    next(e);
  }
});

/* ---------- Listings ---------- */

router.get('/properties', async (req, res, next) => {
  try {
    const filter = req.query.status ? { status: String(req.query.status) } : {};
    res.json(await Property.find(filter).populate('seller', 'name email phone').sort({ createdAt: -1 }).limit(200).lean());
  } catch (e) {
    next(e);
  }
});

router.patch('/properties/:id/review', async (req, res, next) => {
  try {
    if (!validId(req, res)) return;
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found' });
    if (property.status === 'sold') return res.status(400).json({ message: 'This property is already sold' });

    if (req.body.action === 'approve') {
      const pct = req.body.commissionPercent === undefined ? property.commissionPercent : Number(req.body.commissionPercent);
      if (!(pct >= 0 && pct <= 50)) return res.status(400).json({ message: 'Commission must be between 0 and 50 percent' });
      property.commissionPercent = pct;
      property.status = 'approved';
      property.rejectionReason = undefined;
    } else if (req.body.action === 'reject') {
      const reason = String(req.body.reason || '').trim();
      if (!reason) return res.status(400).json({ message: 'Give the seller a reason for rejecting' });
      property.status = 'rejected';
      property.rejectionReason = reason.slice(0, 500);
    } else {
      return res.status(400).json({ message: 'Action must be approve or reject' });
    }
    await property.save();
    res.json(property);
  } catch (e) {
    next(e);
  }
});

router.delete('/properties/:id', async (req, res, next) => {
  try {
    if (!validId(req, res)) return;
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found' });
    await Promise.all(property.photos.map((p) => deleteImage(p.publicId)));
    await User.updateMany({ favourites: property._id }, { $pull: { favourites: property._id } });
    await property.deleteOne();
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

/* ---------- Enquiries ---------- */

router.get('/enquiries', async (req, res, next) => {
  try {
    const filter = req.query.status ? { status: String(req.query.status) } : {};
    const items = await Enquiry.find(filter)
      .populate('buyer', 'name email phone')
      .populate({
        path: 'property',
        select: 'title city area price status commissionPercent seller',
        populate: { path: 'seller', select: 'name email phone' },
      })
      .sort({ createdAt: -1 })
      .limit(200)
      .lean();
    res.json(items);
  } catch (e) {
    next(e);
  }
});

router.patch('/enquiries/:id', async (req, res, next) => {
  try {
    if (!validId(req, res)) return;
    const update = {};
    if (req.body.status !== undefined) {
      // closed_won is only set by recording a deal, so commission is always tracked.
      if (!['new', 'contacted', 'visit_scheduled', 'closed_lost'].includes(req.body.status)) {
        return res.status(400).json({ message: 'Use "Close deal" to mark an enquiry as won' });
      }
      update.status = req.body.status;
    }
    if (req.body.adminNotes !== undefined) update.adminNotes = String(req.body.adminNotes).slice(0, 2000);
    const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!enquiry) return res.status(404).json({ message: 'Enquiry not found' });
    res.json(enquiry);
  } catch (e) {
    next(e);
  }
});

/* ---------- Deals and commission ---------- */

router.post('/deals', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.body.enquiryId)) return res.status(400).json({ message: 'Choose an enquiry' });
    const enquiry = await Enquiry.findById(req.body.enquiryId);
    if (!enquiry || !enquiry.property) return res.status(400).json({ message: 'Only enquiries on local listings can be closed' });
    if (enquiry.status === 'closed_won') return res.status(409).json({ message: 'This deal is already recorded' });

    const property = await Property.findById(enquiry.property);
    if (!property || property.status !== 'approved') {
      return res.status(400).json({ message: 'The property is not available to sell' });
    }

    const salePrice = Number(req.body.salePrice);
    if (!(salePrice > 0)) return res.status(400).json({ message: 'Enter the final sale price' });
    const pct = req.body.commissionPercent === undefined || req.body.commissionPercent === ''
      ? property.commissionPercent
      : Number(req.body.commissionPercent);
    if (!(pct >= 0 && pct <= 50)) return res.status(400).json({ message: 'Commission must be between 0 and 50 percent' });

    const deal = await Deal.create({
      property: property._id,
      seller: property.seller,
      buyer: enquiry.buyer,
      enquiry: enquiry._id,
      salePrice,
      commissionPercent: pct,
      commissionAmount: Math.round(salePrice * pct) / 100,
    });

    property.status = 'sold';
    await property.save();
    enquiry.status = 'closed_won';
    await enquiry.save();
    await Enquiry.updateMany(
      { property: property._id, _id: { $ne: enquiry._id }, status: { $in: ['new', 'contacted', 'visit_scheduled'] } },
      { status: 'closed_lost' }
    );
    res.status(201).json(deal);
  } catch (e) {
    next(e);
  }
});

router.get('/deals', async (req, res, next) => {
  try {
    const items = await Deal.find()
      .populate('property', 'title city area')
      .populate('seller', 'name email phone')
      .populate('buyer', 'name email phone')
      .sort({ createdAt: -1 })
      .lean();
    res.json(items);
  } catch (e) {
    next(e);
  }
});

router.patch('/deals/:id/commission', async (req, res, next) => {
  try {
    if (!validId(req, res)) return;
    const received = req.body.status === 'received';
    if (!received && req.body.status !== 'pending') return res.status(400).json({ message: 'Status must be pending or received' });
    const deal = await Deal.findByIdAndUpdate(
      req.params.id,
      { commissionStatus: req.body.status, receivedAt: received ? new Date() : null },
      { new: true }
    );
    if (!deal) return res.status(404).json({ message: 'Deal not found' });
    res.json(deal);
  } catch (e) {
    next(e);
  }
});

router.get('/users', async (req, res, next) => {
  try {
    res.json(await User.find().select('-favourites').sort({ createdAt: -1 }).limit(300).lean());
  } catch (e) {
    next(e);
  }
});

module.exports = router;
