const SOS = require('../models/SOS');

// @desc    Create SOS alert
// @route   POST /api/sos
// @access  Private
const createSOSAlert = async (req, res) => {
  try {
    const { latitude, longitude, message } = req.body;

    const sos = await SOS.create({
      userId: req.user._id,
      latitude: latitude || null,
      longitude: longitude || null,
      message: message || 'Emergency SOS Alert',
      status: 'active',
    });

    res.status(201).json({
      success: true,
      message: 'SOS alert created',
      sos,
    });
  } catch (error) {
    console.error('CreateSOSAlert error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating SOS alert',
    });
  }
};

// @desc    Get user's SOS alerts
// @route   GET /api/sos
// @access  Private
const getSOSAlerts = async (req, res) => {
  try {
    const alerts = await SOS.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      count: alerts.length,
      alerts,
    });
  } catch (error) {
    console.error('GetSOSAlerts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Resolve SOS alert
// @route   PATCH /api/sos/:id/resolve
// @access  Private
const resolveSOSAlert = async (req, res) => {
  try {
    const sos = await SOS.findById(req.params.id);

    if (!sos) {
      return res.status(404).json({
        success: false,
        message: 'SOS alert not found',
      });
    }

    if (sos.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized',
      });
    }

    sos.status = 'resolved';
    await sos.save();

    res.json({
      success: true,
      message: 'SOS alert resolved',
      sos,
    });
  } catch (error) {
    console.error('ResolveSOSAlert error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

module.exports = { createSOSAlert, getSOSAlerts, resolveSOSAlert };
