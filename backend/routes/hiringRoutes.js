const express = require('express');
const router = express.Router();
const {
  createHiringRequest,
  getContractorHiringRequests,
  getWorkerHiringRequests,
  acceptHiringRequest,
  rejectHiringRequest,
  cancelHiringRequest,
  completeHiringRequest,
} = require('../controllers/hiringController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

// Contractor/Builder routes
router.post('/', authorize('contractor', 'builder'), createHiringRequest);
router.get('/contractor/my-requests', authorize('contractor', 'builder'), getContractorHiringRequests);

// Worker routes
router.get('/worker/my-requests', authorize('worker'), getWorkerHiringRequests);
router.patch('/:id/accept', authorize('worker'), acceptHiringRequest);
router.patch('/:id/reject', authorize('worker'), rejectHiringRequest);

// Contractor cancel
router.patch('/:id/cancel', authorize('contractor', 'builder'), cancelHiringRequest);

// Complete (both can)
router.patch('/:id/complete', completeHiringRequest);

module.exports = router;
