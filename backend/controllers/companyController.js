const Company = require('../models/Company');

// Register Company (1st time for exhibitor)
const registerCompany = async (req, res, next) => {
  try {
    const existing = await Company.findOne({ user: req.user._id });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Company already registered.' });
    }
    const { companyName, description, category, contactEmail, website } = req.body;
    const company = await Company.create({
      user: req.user._id,
      companyName,
      description,
      category,
      contactEmail,
      website,
      status: 'pending',
    });
    res.status(201).json({ success: true, message: 'Company registered successfully!', company });
  } catch (error) {
    next(error);
  }
};

// Get logged-in exhibitor's company profile
const getMyCompany = async (req, res, next) => {
  try {
    const company = await Company.findOne({ user: req.user._id });
    res.status(200).json({ success: true, company });
  } catch (error) {
    next(error);
  }
};

// Update logged-in exhibitor's company profile
const updateMyCompany = async (req, res, next) => {
  try {
    let company = await Company.findOne({ user: req.user._id });
    if (!company) {
      return res.status(404).json({ success: false, message: 'Company profile not found' });
    }

    const { companyName, description, category, contactEmail, website } = req.body;
    company.companyName = companyName || company.companyName;
    company.description = description || company.description;
    company.category = category || company.category;
    company.contactEmail = contactEmail || company.contactEmail;
    company.website = website || company.website;

    await company.save();
    res.status(200).json({ success: true, message: 'Profile updated successfully', company });
  } catch (error) {
    next(error);
  }
};

// Get all companies (Admin)
const getAllCompanies = async (req, res, next) => {
  try {
    const companies = await Company.find({}).populate('user', 'name email');
    res.status(200).json({ success: true, companies });
  } catch (error) {
    next(error);
  }
};

// Get public approved companies (Attendee)
const getPublicCompanies = async (req, res, next) => {
  try {
    const companies = await Company.find({ status: 'approved' });
    res.status(200).json({ success: true, companies });
  } catch (error) {
    next(error);
  }
};

// Update company status (Admin)
const updateCompanyStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const company = await Company.findById(req.params.id);
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });

    company.status = status;
    await company.save();
    res.status(200).json({ success: true, message: `Company status updated to ${status}`, company });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerCompany,
  getMyCompany,
  updateMyCompany,
  getAllCompanies,
  getPublicCompanies,
  updateCompanyStatus,
};