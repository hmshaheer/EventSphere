const express = require('express');
const router = express.Router();
const {
  registerForExpo,
  checkRegistrationStatus,
  getMyTickets,
  listRegistrations,
  removeRegistration,
} = require('../controllers/eventRegistrationController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.get('/', authorize('admin', 'organizer'), listRegistrations);
router.get('/my', getMyTickets);
router.post('/expo/:id', registerForExpo);
router.get('/check/:id', checkRegistrationStatus);
router.delete('/:id', authorize('admin', 'organizer'), removeRegistration);

module.exports = router;
