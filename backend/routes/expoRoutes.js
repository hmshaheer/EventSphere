const express = require('express');
const router = express.Router();
const {
  createExpo,
  getExpos,
  getExpoById,
  updateExpo,
  deleteExpo,
} = require('../controllers/expoController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.route('/')
  .get(getExpos)
  .post(protect, authorize('admin', 'organizer'), createExpo);

router.route('/:id')
  .get(getExpoById)
  .put(protect, authorize('admin', 'organizer'), updateExpo)
  .delete(protect, authorize('admin', 'organizer'), deleteExpo);

module.exports = router;
