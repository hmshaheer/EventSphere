const express = require('express');
const router = express.Router();
const {
  registerCompany,
  getMyCompany,
  updateMyCompany,
  getAllCompanies,
  getPublicCompanies,
  updateCompanyStatus,
} = require('../controllers/companyController');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', protect, registerCompany);
router.get('/my-company', protect, getMyCompany);
router.put('/my-company', protect, updateMyCompany);
router.get('/', protect, getAllCompanies);
router.get('/public', protect, getPublicCompanies);
router.put('/:id/status', protect, updateCompanyStatus);

module.exports = router;