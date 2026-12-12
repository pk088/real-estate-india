const router = require('express').Router();
const mongoose = require('mongoose');
const Property = require('../models/Property');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

router.use(protect);

router.get('/', async (req, res, next) => {
  try {
    const items = await Property.find({ _id: { $in: req.user.favourites }, status: 'approved' }).select('-seller -address').lean();;
    res.json(items);
  } catch (e) {
    next(e);
  }
});

router.post('/:propertyId', async (req, res, next) => {
  try {
    const { propertyId } = req.params;
    if (!mongoose.isValidObjectId(propertyId) || !(await Property.exists({ _id: propertyId, status: 'approved' }))) {
      return res.status(404).json({ message: 'Property not found' });
    }
    const user = await User.findByIdAndUpdate(req.user._id, { $addToSet: { favourites: propertyId } }, { new: true });
    res.json({ favourites: user.favourites.map(String) });
  } catch (e) {
    next(e);
  }
});

router.delete('/:propertyId', async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.user._id, { $pull: { favourites: req.params.propertyId } }, { new: true });
    res.json({ favourites: user.favourites.map(String) });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
