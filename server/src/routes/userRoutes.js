const express = require('express');
const router = express.Router();
const { rateUser, getUserProfile } = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/:id/rate', protect, rateUser);
router.get('/:id', protect, getUserProfile);

module.exports = router;
