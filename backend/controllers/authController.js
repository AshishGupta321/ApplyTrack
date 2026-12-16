const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { sendTokenCookie, clearTokenCookie } = require('../utils/token');

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (await User.findOne({ email })) {
    res.status(409);
    throw new Error('An account with this email already exists');
  }

  const user = await User.create({ name, email, password });
  sendTokenCookie(res, user._id);
  res.status(201).json({ success: true, user });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password'); // same message for both cases
  }

  sendTokenCookie(res, user._id);
  res.json({ success: true, user });
});

// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

// POST /api/auth/logout
const logout = asyncHandler(async (req, res) => {
  clearTokenCookie(res);
  res.json({ success: true, message: 'Logged out successfully' });
});

module.exports = { register, login, getMe, logout };