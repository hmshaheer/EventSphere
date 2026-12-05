const Product = require('../models/Product');
const Company = require('../models/Company');

// @desc    Add new product by exhibitor
const addProduct = async (req, res, next) => {
  try {
    const company = await Company.findOne({ user: req.user._id });
    if (!company) {
      return res.status(400).json({ success: false, message: 'Please register your company profile first.' });
    }

    const { name, description, price, category, image } = req.body;
    const product = await Product.create({
      company: company._id,
      name,
      description,
      price,
      category,
      image: image || '',
      status: 'pending',
    });

    res.status(201).json({ success: true, message: 'Product submitted for admin approval!', product });
  } catch (error) {
    next(error);
  }
};

// @desc    Get approved products for public/attendees
const getPublicProducts = async (req, res, next) => {
  try {
    const products = await Product.find({ status: 'approved' }).populate('company', 'companyName website');
    res.status(200).json({ success: true, products });
  } catch (error) {
    next(error);
  }
};

// @desc    Get products added by logged-in exhibitor's company
const getMyProducts = async (req, res, next) => {
  try {
    const company = await Company.findOne({ user: req.user._id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company profile not found' });
    }

    const products = await Product.find({ company: company._id });
    res.status(200).json({ success: true, products });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all products for admin moderation with company & exhibitor info
const getAllProductsAdmin = async (req, res, next) => {
  try {
    const products = await Product.find({}).populate({
      path: 'company',
      select: 'companyName contactEmail website user',
      populate: {
        path: 'user',
        select: 'name email',
      },
    });
    res.status(200).json({ success: true, products });
  } catch (error) {
    next(error);
  }
};

// @desc    Update product by exhibitor
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    const company = await Company.findOne({ user: req.user._id });
    if (!company || product.company.toString() !== company._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this product' });
    }

    const { name, description, price, category, image } = req.body;
    product.name = name || product.name;
    product.description = description || product.description;
    product.price = price || product.price;
    product.category = category || product.category;
    product.image = image || product.image;
    product.status = 'pending';

    await product.save();
    res.status(200).json({ success: true, message: 'Product updated and sent for re-approval!', product });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete product by exhibitor
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    const company = await Company.findOne({ user: req.user._id });
    if (!company || product.company.toString() !== company._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this product' });
    }

    await product.deleteOne();
    res.status(200).json({ success: true, message: 'Product deleted successfully!' });
  } catch (error) {
    next(error);
  }
};

// @desc    Update product status by admin (approve/reject)
const updateProductStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    product.status = status;
    await product.save();
    res.status(200).json({ success: true, message: `Product status updated to ${status}`, product });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  addProduct,
  getPublicProducts,
  getMyProducts,
  getAllProductsAdmin,
  updateProduct,
  deleteProduct,
  updateProductStatus,
};