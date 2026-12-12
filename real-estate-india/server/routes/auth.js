const router = require('express').Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const sign = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
const shape = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  role: u.role,
  favourites: (u.favourites || []).map(String),
});

router.post('/register', async (req, res, next) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const phone = String(req.body.phone || '').replace(/\D/g, '').slice(-10);
    const role = req.body.role === 'seller' ? 'seller' : 'buyer'; // admin accounts are never self-registered

    if (name.length < 2) return res.status(400).json({ message: 'Enter your name' });
    if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Enter a valid email address' });
    if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
    if (!/^[6-9]\d{9}$/.test(phone)) return res.status(400).json({ message: 'Enter a valid 10-digit mobile number' });
    if (await User.findOne({ email })) return res.status(409).json({ message: 'An account with this email already exists' });

    const user = await User.create({ name, email, password, phone, role });
    res.status(201).json({ token: sign(user), user: shape(user) });
  } catch (e) {
    next(e);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchesPassword(String(req.body.password || '')))) {
      return res.status(401).json({ message: 'Email or password is incorrect' });
    }
    res.json({ token: sign(user), user: shape(user) });
  } catch (e) {
    next(e);
  }
});

router.get('/me', protect, (req, res) => res.json(shape(req.user)));

module.exports = router;
