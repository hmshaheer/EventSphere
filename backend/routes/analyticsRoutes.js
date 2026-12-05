const express = require('express');
const router = express.Router();
const {
  getDashboardAnalytics,
  getExpoAnalytics,
  getAttendeeAnalytics,
  getExhibitorAnalytics,
  getSessionAnalytics,
  getBoothAnalytics,
} = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);
router.use(authorize('admin', 'organizer'));

router.get('/dashboard', getDashboardAnalytics);
router.get('/expo/:expoId', getExpoAnalytics);
router.get('/attendees/:expoId', getAttendeeAnalytics);
router.get('/exhibitors/:expoId', getExhibitorAnalytics);
router.get('/sessions/:expoId', getSessionAnalytics);
router.get('/booths/:expoId', getBoothAnalytics);

module.exports = router;
