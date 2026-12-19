const Exhibitor = require('../models/Exhibitor');
const Booth = require('../models/Booth');

// @desc    Create/Register an exhibitor profile
// @route   POST /api/exhibitors
// @access  Private (Exhibitor, Admin)
const createExhibitor = async (req, res, next) => {
  try {
    const {
      companyName,
      description,
      logo,
      website,
      contactEmail,
      phone,
      products,
      category,
      documents,
    } = req.body;

    const existingExhibitor = await Exhibitor.findOne({ user: req.user._id });
    if (existingExhibitor) {
      return res.status(400).json({
        success: false,
        message: 'An exhibitor profile already exists for this account',
        exhibitor: existingExhibitor,
      });
    }

    const exhibitor = await Exhibitor.create({
      user: req.user._id,
      companyName,
      description,
      logo,
      website,
      contactEmail: contactEmail || req.user.email,
      phone: phone || req.user.phone,
      products: products || [],
      category: category || 'General',
      documents: documents || [],
      status: 'pending',
    });

    res.status(201).json({
      success: true,
      message: 'Exhibitor registration submitted. Pending approval.',
      exhibitor,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all exhibitors
// @route   GET /api/exhibitors
// @access  Public
const getExhibitors = async (req, res, next) => {
  try {
    const { status, category, search } = req.query;
    const query = {};

    if (status) {
      query.status = status;
    }

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { companyName: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const exhibitors = await Exhibitor.find(query)
      .populate('user', 'name profileImage')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: exhibitors.length,
      exhibitors,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single exhibitor by ID
// @route   GET /api/exhibitors/:id
// @access  Public
const getExhibitorById = async (req, res, next) => {
  try {
    const exhibitor = await Exhibitor.findById(req.params.id).populate(
      'user',
      'name email phone profileImage'
    );

    if (!exhibitor) {
      return res.status(404).json({
        success: false,
        message: 'Exhibitor profile not found',
      });
    }

    // Also find booths assigned to this exhibitor
    const booths = await Booth.find({ exhibitor: exhibitor._id }).populate('expo', 'title date location');

    res.status(200).json({
      success: true,
      exhibitor,
      booths,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user's exhibitor profile
// @route   GET /api/exhibitors/me
// @access  Private
const getMyExhibitorProfile = async (req, res, next) => {
  try {
    const exhibitor = await Exhibitor.findOne({ user: req.user._id });

    if (!exhibitor) {
      return res.status(404).json({
        success: false,
        message: 'No exhibitor profile found for current user',
      });
    }

    const booths = await Booth.find({ exhibitor: exhibitor._id }).populate('expo', 'title date location');

    res.status(200).json({
      success: true,
      exhibitor,
      booths,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update exhibitor profile
// @route   PUT /api/exhibitors/:id
// @access  Private (Exhibitor owner, Admin)
const updateExhibitor = async (req, res, next) => {
  try {
    let exhibitor = await Exhibitor.findById(req.params.id);

    if (!exhibitor) {
      return res.status(404).json({
        success: false,
        message: 'Exhibitor not found',
      });
    }

    if (req.user.role !== 'admin' && exhibitor.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to modify this exhibitor profile',
      });
    }

    // Do not allow non-admin to change their own approval status directly
    if (req.user.role !== 'admin' && req.body.status) {
      delete req.body.status;
    }

    exhibitor = await Exhibitor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Exhibitor profile updated successfully',
      exhibitor,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve exhibitor application
// @route   PUT /api/exhibitors/:id/approve
// @access  Private (Admin, Organizer)
const approveExhibitor = async (req, res, next) => {
  try {
    const exhibitor = await Exhibitor.findById(req.params.id);

    if (!exhibitor) {
      return res.status(404).json({
        success: false,
        message: 'Exhibitor not found',
      });
    }

    exhibitor.status = 'approved';
    await exhibitor.save();

    res.status(200).json({
      success: true,
      message: 'Exhibitor application approved successfully',
      exhibitor,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reject exhibitor application
// @route   PUT /api/exhibitors/:id/reject
// @access  Private (Admin, Organizer)
const rejectExhibitor = async (req, res, next) => {
  try {
    const exhibitor = await Exhibitor.findById(req.params.id);

    if (!exhibitor) {
      return res.status(404).json({
        success: false,
        message: 'Exhibitor not found',
      });
    }

    exhibitor.status = 'rejected';
    await exhibitor.save();

    res.status(200).json({
      success: true,
      message: 'Exhibitor application rejected',
      exhibitor,
    });
  } catch (error) {
    next(error);
  }
};

const getMyProducts = async (req,res,next)=>{try{const e=await Exhibitor.findOne({user:req.user._id});if(!e)return res.status(404).json({success:false,message:'Exhibitor profile not found'});res.json({success:true,products:e.products})}catch(err){next(err)}};
const addProduct = async (req,res,next)=>{try{const e=await Exhibitor.findOne({user:req.user._id});if(!e)return res.status(404).json({success:false,message:'Exhibitor profile not found'});e.products.push(req.body);await e.save();res.status(201).json({success:true,product:e.products[e.products.length-1]})}catch(err){next(err)}};
const updateProduct = async (req,res,next)=>{try{const e=await Exhibitor.findOne({user:req.user._id});if(!e)return res.status(404).json({success:false,message:'Exhibitor profile not found'});const p=e.products.id(req.params.productId);if(!p)return res.status(404).json({success:false,message:'Product not found'});Object.assign(p,req.body);await e.save();res.json({success:true,product:p})}catch(err){next(err)}};
const deleteProduct = async (req,res,next)=>{try{const e=await Exhibitor.findOne({user:req.user._id});if(!e)return res.status(404).json({success:false,message:'Exhibitor profile not found'});const p=e.products.id(req.params.productId);if(!p)return res.status(404).json({success:false,message:'Product not found'});p.deleteOne();await e.save();res.json({success:true,message:'Product deleted'})}catch(err){next(err)}};
module.exports = {
  createExhibitor,
  getExhibitors,
  getExhibitorById,
  getMyExhibitorProfile,
  updateExhibitor,
  approveExhibitor,
  rejectExhibitor,
  getMyProducts, addProduct, updateProduct, deleteProduct,
};
