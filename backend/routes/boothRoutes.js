const express = require('express');
const router = express.Router();
const {
  createBooth,
  getAdminBooths,
  assignBooth,
  updateBooth,
  deleteBooth,
  getCompanyBooths,
  applyForBooth,
  getAttendeeBooths
} = require('../controllers/boothController');

// Admin Routes
router.post('/admin/booths', createBooth);
router.get('/admin/booths', getAdminBooths);
router.put('/admin/booths/:id/assign', assignBooth);
router.put('/admin/booths/:id', updateBooth);     // NEW
router.delete('/admin/booths/:id', deleteBooth); // NEW

// Company Routes
router.get('/company/booths', getCompanyBooths);
router.post('/company/booths/:id/apply', applyForBooth);

// Attendee Routes
router.get('/attendee/booths', getAttendeeBooths);

module.exports = router;