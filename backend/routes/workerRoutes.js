const express = require('express');
const router = express.Router();
const {
  getWorkers,
  getWorkerById,
  updateWorkerProfile,
  saveWorkerPrices,
  getWorkerPrices,
  saveDailyRecord,
  getDailyRecords,
} = require('../controllers/workerController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All routes are protected
router.use(protect);

router.get('/', getWorkers);
router.get('/prices/me', authorize('worker'), getWorkerPrices);
router.get('/daily-records', authorize('worker'), getDailyRecords);
router.get('/:id', getWorkerById);
router.put('/profile', authorize('worker'), updateWorkerProfile);
router.put('/prices', authorize('worker'), saveWorkerPrices);
router.post('/daily-record', authorize('worker'), saveDailyRecord);

module.exports = router;
