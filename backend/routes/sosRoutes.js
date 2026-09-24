const express = require('express');
const router = express.Router();
const { createSOSAlert, getSOSAlerts, resolveSOSAlert } = require('../controllers/sosController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/', createSOSAlert);
router.get('/', getSOSAlerts);
router.patch('/:id/resolve', resolveSOSAlert);

module.exports = router;
