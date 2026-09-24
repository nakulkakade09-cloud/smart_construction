const Worker = require('../models/Worker');
const WorkerRecord = require('../models/WorkerRecord');

// @desc    Get all workers (for contractor search)
// @route   GET /api/workers
// @access  Private
const getWorkers = async (req, res) => {
  try {
    const { skill, location, minRating, availability } = req.query;

    let filter = {};

    // Filter by skill
    if (skill) {
      filter.skills = { $in: [skill] };
    }

    // Filter by location
    if (location) {
      filter.location = { $regex: location, $options: 'i' };
    }

    // Filter by minimum rating
    if (minRating) {
      filter.rating = { $gte: parseFloat(minRating) };
    }

    // Filter by availability
    if (availability !== undefined) {
      filter.availability = availability === 'true';
    }

    const workers = await Worker.find(filter)
      .populate('userId', 'name email role')
      .sort({ rating: -1 });

    res.json({
      success: true,
      count: workers.length,
      workers,
    });
  } catch (error) {
    console.error('GetWorkers error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching workers',
    });
  }
};

// @desc    Get single worker by ID
// @route   GET /api/workers/:id
// @access  Private
const getWorkerById = async (req, res) => {
  try {
    const worker = await Worker.findById(req.params.id)
      .populate('userId', 'name email role');

    if (!worker) {
      return res.status(404).json({
        success: false,
        message: 'Worker not found',
      });
    }

    res.json({
      success: true,
      worker,
    });
  } catch (error) {
    console.error('GetWorkerById error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Update worker profile
// @route   PUT /api/workers/profile
// @access  Private (worker only)
const updateWorkerProfile = async (req, res) => {
  try {
    const { name, phone, skills, experience, location, availability, dailyRate, hourlyRate, profilePic } = req.body;

    let worker = await Worker.findOne({ userId: req.user._id });

    if (!worker) {
      return res.status(404).json({
        success: false,
        message: 'Worker profile not found',
      });
    }

    // Update fields
    if (name !== undefined) worker.name = name;
    if (phone !== undefined) worker.phone = phone;
    if (skills !== undefined) worker.skills = skills;
    if (experience !== undefined) worker.experience = experience;
    if (location !== undefined) worker.location = location;
    if (availability !== undefined) worker.availability = availability;
    if (dailyRate !== undefined) worker.dailyRate = dailyRate;
    if (hourlyRate !== undefined) worker.hourlyRate = hourlyRate;
    if (profilePic !== undefined) worker.profilePic = profilePic;

    await worker.save();

    res.json({
      success: true,
      message: 'Profile updated',
      worker,
    });
  } catch (error) {
    console.error('UpdateWorkerProfile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Save/update worker prices
// @route   PUT /api/workers/prices
// @access  Private (worker only)
const saveWorkerPrices = async (req, res) => {
  try {
    const { prices } = req.body;

    if (!prices || !Array.isArray(prices)) {
      return res.status(400).json({
        success: false,
        message: 'Prices array is required',
      });
    }

    let worker = await Worker.findOne({ userId: req.user._id });

    if (!worker) {
      return res.status(404).json({
        success: false,
        message: 'Worker profile not found',
      });
    }

    worker.prices = prices;
    await worker.save();

    res.json({
      success: true,
      message: 'Prices updated',
      prices: worker.prices,
    });
  } catch (error) {
    console.error('SaveWorkerPrices error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Get worker's own prices
// @route   GET /api/workers/prices/me
// @access  Private (worker only)
const getWorkerPrices = async (req, res) => {
  try {
    const worker = await Worker.findOne({ userId: req.user._id });

    if (!worker) {
      return res.status(404).json({
        success: false,
        message: 'Worker profile not found',
      });
    }

    res.json({
      success: true,
      prices: worker.prices || [],
    });
  } catch (error) {
    console.error('GetWorkerPrices error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Save daily work record
// @route   POST /api/workers/daily-record
// @access  Private (worker only)
const saveDailyRecord = async (req, res) => {
  try {
    const { date, time, target, earned, expenses, profit } = req.body;

    const record = await WorkerRecord.create({
      userId: req.user._id,
      date: date || new Date().toLocaleDateString(),
      time: time || new Date().toLocaleTimeString(),
      target: target || 0,
      earned: earned || 0,
      expenses: expenses || 0,
      profit: profit || 0,
    });

    res.status(201).json({
      success: true,
      message: 'Record saved',
      record,
    });
  } catch (error) {
    console.error('SaveDailyRecord error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Get worker's daily records
// @route   GET /api/workers/daily-records
// @access  Private (worker only)
const getDailyRecords = async (req, res) => {
  try {
    const records = await WorkerRecord.find({ userId: req.user._id })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: records.length,
      records,
    });
  } catch (error) {
    console.error('GetDailyRecords error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

module.exports = {
  getWorkers,
  getWorkerById,
  updateWorkerProfile,
  saveWorkerPrices,
  getWorkerPrices,
  saveDailyRecord,
  getDailyRecords,
};
