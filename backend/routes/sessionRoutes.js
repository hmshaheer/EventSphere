const express = require('express');
const router = express.Router();
const {
  createSession,
  getSessionsByExpo,
  getSessionById,
  updateSession,
  deleteSession,
  registerForSession,
  bookmarkSession,
  removeBookmark,
} = require('../controllers/sessionController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/expo/:expoId', getSessionsByExpo);

router.route('/')
  .post(protect, authorize('admin', 'organizer'), createSession);

router.route('/:id')
  .get(getSessionById)
  .put(protect, authorize('admin', 'organizer'), updateSession)
  .delete(protect, authorize('admin', 'organizer'), deleteSession);

router.post('/:id/register', protect, registerForSession);
router.route('/:id/bookmark')
  .post(protect, bookmarkSession)
  .delete(protect, removeBookmark);

module.exports = router;
