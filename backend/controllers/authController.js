
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const { sendTokenCookie, clearTokenCookie } = require('../utils/token');

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  // Validate required fields
  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Please provide name, email and password');
  }

  // Normalize email
  const normalizedEmail = email.trim().toLowerCase();

  // Check if account already exists
  const existingUser = await User.findOne({
    email: normalizedEmail
  });

  if (existingUser) {
    res.status(409);
    throw new Error('An account with this email already exists');
  }

  // Create user
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password
  });

  // Generate authentication cookie
  sendTokenCookie(res, user._id);

  // Never return password
  const safeUser = user.toObject();
  delete safeUser.password;

  res.status(201).json({
    success: true,
    user: safeUser
  });
});


// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide email and password');
  }

  // Normalize email
  const normalizedEmail = email.trim().toLowerCase();

  // Fetch user including password for comparison
  const user = await User.findOne({
    email: normalizedEmail
  }).select('+password');

  // Verify password
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  // Generate authentication cookie
  sendTokenCookie(res, user._id);

  // Never return password
  const safeUser = user.toObject();
  delete safeUser.password;

  res.status(200).json({
    success: true,
    user: safeUser
  });
});


// GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user
  });
});


// POST /api/auth/logout
const logout = asyncHandler(async (req, res) => {
  clearTokenCookie(res);

  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
});
// PUT /api/auth/profile
const updateProfile = asyncHandler(async (req, res) => {
  // Only the name can change; the user id always comes from the verified token
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name: req.body.name },
    { returnDocument: 'after', runValidators: true }
  );
  res.json({ success: true, user });
});

module.exports = { register, login, getMe, logout, updateProfile };
