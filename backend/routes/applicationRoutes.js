const express = require('express');
const c = require('../controllers/applicationController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const { idRule, createRules, updateRules, statusRules, listRules } = require('../utils/applicationValidators');

const router = express.Router();
router.use(protect); // every route below requires login

router.route('/')
  .get(listRules, validate, c.getApplications)
  .post(createRules, validate, c.createApplication);

router.patch('/:id/status', statusRules, validate, c.updateStatus);

router.route('/:id')
  .get(idRule, validate, c.getApplication)
  .put(updateRules, validate, c.updateApplication)
  .delete(idRule, validate, c.deleteApplication);

module.exports = router;