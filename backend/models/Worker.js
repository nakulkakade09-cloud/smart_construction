const mongoose = require('mongoose');

const priceSchema = new mongoose.Schema({
  serviceId: { type: String, required: true },
  serviceName: { type: String, default: '' },
  price: { type: Number, required: true, min: 0 },
  priceType: { type: String, enum: ['fixed', 'negotiable'], default: 'fixed' },
  unit: { type: String, enum: ['per_visit', 'per_day', 'per_hour', 'per_project'], default: 'per_day' },
  updatedAt: { type: Date, default: Date.now },
}, { _id: false });

const workerSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  phone: {
    type: String,
    trim: true,
    default: '',
  },
  skills: [{
    type: String,
    trim: true,
  }],
  experience: {
    type: Number,
    default: 0,
    min: 0,
  },
  location: {
    type: String,
    trim: true,
    default: '',
  },
  availability: {
    type: Boolean,
    default: true,
  },
  dailyRate: {
    type: Number,
    default: 0,
    min: 0,
  },
  hourlyRate: {
    type: Number,
    default: 0,
    min: 0,
  },
  prices: [priceSchema],
  profilePic: {
    type: String,
    default: '👷',
  },
  rating: {
    type: Number,
    default: 4.0,
    min: 0,
    max: 5,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Worker', workerSchema);
