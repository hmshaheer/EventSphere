const Booth = require('../models/Booth');
const Company = require('../models/Company');

// Optional expo filter: ?eventId=... or ?expoId=...
const expoFilter = (req) => {
  const id = req.query.eventId || req.query.expoId;
  return id && /^[a-f\d]{24}$/i.test(id) ? { expo: id } : {};
};
// Front-end pages read booth.event, so expose the populated expo under that name too.
const withEvent = (booths) => booths.map((b) => ({ ...b, event: b.expo || null }));

// 1. Admin: Create Booth
exports.createBooth = async (req, res) => {
  try {
    const { boothNumber, size, price, expo } = req.body;
    const newBooth = new Booth({ boothNumber, size, price, expo: expo || null });
    await newBooth.save();
    res.status(201).json({ message: 'Booth created successfully', booth: newBooth });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// 2. Admin: Get All Booths with Real Company Names
exports.getAdminBooths = async (req, res) => {
  try {
    const booths = await Booth.find(expoFilter(req))
      .populate('expo', 'title')
      .populate('applicants', 'name companyName email role')
      .populate('assignedTo', 'name companyName email role')
      .sort({ boothNumber: 1 })
      .lean();

    for (let booth of booths) {
      if (booth.applicants && booth.applicants.length > 0) {
        for (let applicant of booth.applicants) {
          try {
            const compProfile = await Company.findOne({ 
              $or: [{ user: applicant._id }, { userId: applicant._id }, { _id: applicant._id }] 
            });
            if (compProfile && compProfile.companyName) {
              applicant.companyName = compProfile.companyName;
            }
          } catch (e) {}
        }
      }
      if (booth.assignedTo) {
        try {
          const compProfile = await Company.findOne({ 
            $or: [{ user: booth.assignedTo._id }, { userId: booth.assignedTo._id }, { _id: booth.assignedTo._id }] 
          });
          if (compProfile && compProfile.companyName) {
            booth.assignedTo.companyName = compProfile.companyName;
          }
        } catch (e) {}
      }
    }

    res.json({ booths: withEvent(booths) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// 3. Admin: Assign Booth to Company
exports.assignBooth = async (req, res) => {
  try {
    const { companyId } = req.body;
    const booth = await Booth.findById(req.params.id);
    if (!booth) return res.status(404).json({ message: 'Booth not found' });

    booth.assignedTo = companyId;
    booth.status = 'assigned';
    booth.applicants = []; 
    await booth.save();

    res.json({ message: 'Booth assigned successfully!', booth });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// 4. Admin: Update Booth
exports.updateBooth = async (req, res) => {
  try {
    const { boothNumber, size, price, expo } = req.body;
    const changes = { boothNumber, size, price };
    if (expo !== undefined) changes.expo = expo || null;
    const updatedBooth = await Booth.findByIdAndUpdate(
      req.params.id,
      changes,
      { new: true }
    );
    if (!updatedBooth) return res.status(404).json({ message: 'Booth not found' });
    res.json({ message: 'Booth updated successfully', booth: updatedBooth });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// 5. Admin: Delete Booth
exports.deleteBooth = async (req, res) => {
  try {
    const booth = await Booth.findByIdAndDelete(req.params.id);
    if (!booth) return res.status(404).json({ message: 'Booth not found' });
    res.json({ message: 'Booth deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// 6. Company: Get Available & Assigned Booths
exports.getCompanyBooths = async (req, res) => {
  try {
    const companyId = req.query.companyId;
    const availableBooths = await Booth.find({ status: { $ne: 'assigned' }, ...expoFilter(req) }).populate('expo', 'title').sort({ boothNumber: 1 }).lean();

    let assignedBooths = [];
    if (companyId && companyId !== 'COMPANY_ID_PLACEHOLDER' && companyId !== 'undefined') {
      assignedBooths = await Booth.find({ assignedTo: companyId, ...expoFilter(req) }).populate('expo', 'title').lean();
    }

    res.json({ availableBooths: withEvent(availableBooths), assignedBooths: withEvent(assignedBooths) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// 7. Company: Apply for a Booth
exports.applyForBooth = async (req, res) => {
  try {
    const boothId = req.params.id;
    const { companyId } = req.body;

    if (!companyId || companyId === 'COMPANY_ID_PLACEHOLDER') {
      return res.status(400).json({ message: 'Invalid company ID. Please log in again.' });
    }

    const booth = await Booth.findById(boothId);
    if (!booth) return res.status(404).json({ message: 'Booth not found' });

    if (booth.applicants.includes(companyId)) {
      return res.status(400).json({ message: 'You have already applied for this booth' });
    }

    booth.applicants.push(companyId);
    if (booth.status === 'available') {
      booth.status = 'pending';
    }
    await booth.save();

    res.json({ message: 'Applied for booth successfully!' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// 8. Attendee: View All Booths with Real Company Names
exports.getAttendeeBooths = async (req, res) => {
  try {
    const booths = await Booth.find(expoFilter(req)).populate('expo', 'title').populate('assignedTo', 'companyName name email').sort({ boothNumber: 1 }).lean();
    
    for (let booth of booths) {
      if (booth.assignedTo) {
        try {
          const compProfile = await Company.findOne({ 
            $or: [{ user: booth.assignedTo._id }, { userId: booth.assignedTo._id }, { _id: booth.assignedTo._id }] 
          });
          if (compProfile && compProfile.companyName) {
            booth.assignedTo.companyName = compProfile.companyName;
          }
        } catch (e) {}
      }
    }

    res.json({ booths: withEvent(booths) });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};