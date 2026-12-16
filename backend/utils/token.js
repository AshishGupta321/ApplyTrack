const jwt = require('jsonwebtoken');

const baseOptions = () => ({
  httpOnly: true, // JavaScript in the browser cannot read this cookie
  secure: process.env.NODE_ENV === 'production', // HTTPS only in production
  sameSite: 'lax', // basic CSRF protection
});

const sendTokenCookie = (res, userId) => {
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
  res.cookie('token', token, {
    ...baseOptions(),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const clearTokenCookie = (res) => res.clearCookie('token', baseOptions());

module.exports = { sendTokenCookie, clearTokenCookie };
