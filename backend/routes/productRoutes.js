const express = require('express');
const router = express.Router();
const {
  addProduct,
  getPublicProducts,
  getMyProducts,
  getAllProductsAdmin,
  updateProduct,
  deleteProduct,
  updateProductStatus,
} = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');

router.post('/add', protect, addProduct);
router.get('/public', protect, getPublicProducts);
router.get('/my-products', protect, getMyProducts);
router.get('/all', protect, getAllProductsAdmin); // <-- Yeh route add ho gaya hai
router.put('/:id', protect, updateProduct);
router.delete('/:id', protect, deleteProduct);
router.put('/:id/status', protect, updateProductStatus);

module.exports = router;