const { body } = require('express-validator');

const registerRules = [
  body('name')
    .isString().withMessage('Name must be text')
    .trim()
    .isLength({ min: 2, max: 60 }).withMessage('Name must be 2-60 characters'),
  body('email')
    .isString().withMessage('Email must be text')
    .trim()
    .toLowerCase()
    .isEmail().withMessage('Please provide a valid email address'),
  body('password')
    .isString().withMessage('Password must be text')
    .isLength({ min: 8, max: 72 }).withMessage('Password must be 8-72 characters')
    .matches(/[A-Za-z]/).withMessage('Password must contain a letter')
    .matches(/\d/).withMessage('Password must contain a number'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) throw new Error('Passwords do not match');
    return true;
  }),
];

const loginRules = [
  body('email')
    .isString().withMessage('Email must be text')
    .trim()
    .toLowerCase()
    .isEmail().withMessage('Please provide a valid email address'),
  body('password')
    .isString().withMessage('Password must be text')
    .notEmpty().withMessage('Password is required'),
];

const profileRules = [
  body('name')
    .isString().withMessage('Name must be text')
    .trim()
    .isLength({ min: 2, max: 60 }).withMessage('Name must be 2-60 characters'),
];

module.exports = { registerRules, loginRules, profileRules };
