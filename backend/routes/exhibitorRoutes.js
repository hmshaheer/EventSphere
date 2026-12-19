const express = require('express');
const router = express.Router();
const {
  createExhibitor,
  getExhibitors,
  getExhibitorById,
  getMyExhibitorProfile,
  updateExhibitor,
  approveExhibitor,
  rejectExhibitor,
  getMyProducts, addProduct, updateProduct, deleteProduct,
} = require('../controllers/exhibitorController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.route('/')
  .get(getExhibitors)
  .post(protect, createExhibitor);

router.get('/me', protect, getMyExhibitorProfile);
const applications=require('../controllers/exhibitorApplicationController');
router.get('/applications',protect,applications.list);
router.get('/products',protect,getMyProducts);
router.post('/products',protect,addProduct);
router.put('/products/:productId',protect,updateProduct);
router.delete('/products/:productId',protect,deleteProduct);
router.post('/applications/:expoId',protect,applications.apply);
router.put('/applications/:id/review',protect,authorize('admin','organizer'),applications.review);

router.route('/:id')
  .get(getExhibitorById)
  .put(protect, updateExhibitor);

router.put('/:id/approve', protect, authorize('admin', 'organizer'), approveExhibitor);
router.put('/:id/reject', protect, authorize('admin', 'organizer'), rejectExhibitor);

module.exports = router;
