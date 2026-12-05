const express = require('express');
const router = express.Router();
const { registerForExpo, checkRegistrationStatus } = require('../controllers/eventRegistrationController');
const { protect } = require('../middleware/authMiddleware');

router.post('/expo/:id', protect, registerForExpo);
router.get('/check/:id', protect, checkRegistrationStatus);

module.exports = router;