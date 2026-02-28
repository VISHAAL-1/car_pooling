const express = require('express');
const router = express.Router();
const { submitReport } = require('../controllers/reportController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/').post(protect, submitReport);

module.exports = router;
