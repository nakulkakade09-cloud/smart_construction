const express = require('express');
const router = express.Router();
const { getContractorProfile, updateContractorProfile } = require('../controllers/contractorController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/profile', authorize('contractor', 'builder'), getContractorProfile);
router.put('/profile', authorize('contractor', 'builder'), updateContractorProfile);

module.exports = router;
