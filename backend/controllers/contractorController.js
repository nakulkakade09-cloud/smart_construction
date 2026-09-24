const Contractor = require('../models/Contractor');

// @desc    Get contractor profile
// @route   GET /api/contractors/profile
// @access  Private
const getContractorProfile = async (req, res) => {
  try {
    const contractor = await Contractor.findOne({ userId: req.user._id })
      .populate('userId', 'name email role');

    if (!contractor) {
      return res.status(404).json({
        success: false,
        message: 'Contractor profile not found',
      });
    }

    res.json({
      success: true,
      contractor,
    });
  } catch (error) {
    console.error('GetContractorProfile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Update contractor profile
// @route   PUT /api/contractors/profile
// @access  Private (contractor/builder)
const updateContractorProfile = async (req, res) => {
  try {
    const { companyName, name, phone, location, projects } = req.body;

    let contractor = await Contractor.findOne({ userId: req.user._id });

    if (!contractor) {
      return res.status(404).json({
        success: false,
        message: 'Contractor profile not found',
      });
    }

    if (companyName !== undefined) contractor.companyName = companyName;
    if (name !== undefined) contractor.name = name;
    if (phone !== undefined) contractor.phone = phone;
    if (location !== undefined) contractor.location = location;
    if (projects !== undefined) contractor.projects = projects;

    await contractor.save();

    res.json({
      success: true,
      message: 'Profile updated',
      contractor,
    });
  } catch (error) {
    console.error('UpdateContractorProfile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

module.exports = { getContractorProfile, updateContractorProfile };
