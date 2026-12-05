const express = require('express');
const router = express.Router();
const {
  getScheduleByExpo,
  getMySchedule,
} = require('../controllers/scheduleController');
const { protect } = require('../middleware/authMiddleware');

router.get('/my', protect, getMySchedule);
router.get('/expo/:expoId', getScheduleByExpo);

module.exports = router;
