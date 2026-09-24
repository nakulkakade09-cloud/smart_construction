const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  contractorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  workerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  projectId: {
    type: String,
    trim: true,
    default: '',
  },
  hiringRequestId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'HiringRequest',
    default: null,
  },
  status: {
    type: String,
    enum: ['pending', 'paid', 'cancelled'],
    default: 'pending',
  },
  invoiceNumber: {
    type: String,
    required: true,
    unique: true,
  },
  supplier: {
    type: String,
    trim: true,
    default: '',
  },
  material: {
    type: String,
    trim: true,
    default: '',
  },
  amount: {
    type: Number,
    default: 0,
    min: 0,
  },
  gstNumber: {
    type: String,
    trim: true,
    default: '',
  },
  image: {
    type: String,
    default: '',
  },
  mode: {
    type: String,
    enum: ['photo', 'manual'],
    default: 'manual',
  },
  date: {
    type: Date,
    default: Date.now,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Invoice', invoiceSchema);
