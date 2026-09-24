const mongoose = require('mongoose');

const hiringRequestSchema = new mongoose.Schema({
  contractorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Contractor ID is required'],
  },
  workerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Worker ID is required'],
  },
  projectId: {
    type: String,
    trim: true,
    default: '',
  },
  jobTitle: {
    type: String,
    trim: true,
    default: '',
  },
  workDescription: {
    type: String,
    trim: true,
    default: '',
  },
  workerType: {
    type: String,
    trim: true,
    default: '',
  },
  location: {
    type: String,
    trim: true,
    default: '',
  },
  startDate: {
    type: Date,
  },
  endDate: {
    type: Date,
  },
  duration: {
    type: Number,
    default: 1,
    min: 1,
  },
  paymentType: {
    type: String,
    enum: ['fixed', 'daily', 'hourly', 'negotiable'],
    default: 'fixed',
  },
  fixedPrice: {
    type: Number,
    default: 0,
    min: 0,
  },
  dailyRate: {
    type: Number,
    default: 0,
    min: 0,
  },
  urgency: {
    type: String,
    enum: ['normal', 'urgent'],
    default: 'normal',
  },
  numWorkers: {
    type: Number,
    default: 1,
    min: 1,
  },
  notes: {
    type: String,
    trim: true,
    default: '',
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'cancelled', 'completed'],
    default: 'pending',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update the updatedAt field before saving
hiringRequestSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('HiringRequest', hiringRequestSchema);
