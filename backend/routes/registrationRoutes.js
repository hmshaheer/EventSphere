const express = require('express');
const router = express.Router();
const {
  registerForExpo,
  getMyRegistrations,
  getRegistrationsByExpo,
  updateRegistrationStatus,
  cancelRegistration,
} = require('../controllers/registrationController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.get('/my', getMyRegistrations);

router.route('/expo/:expoId')
  .post(authorize('attendee'), registerForExpo)
  .get(authorize('admin', 'organizer'), getRegistrationsByExpo);
router.post('/', authorize('attendee'), (req,res,next)=>{ if(!req.body?.expo)return res.status(400).json({success:false,message:'Expo is required'}); req.params.expoId=req.body.expo; return registerForExpo(req,res,next); });

router.put('/:id/status', authorize('admin', 'organizer'), updateRegistrationStatus);
router.delete('/:id', cancelRegistration);

module.exports = router;
