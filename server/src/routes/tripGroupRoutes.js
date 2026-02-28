const express = require('express');
const router = express.Router();
const { joinTripGroup, getMyTripGroups, leaveTripGroup, switchToAuto } = require('../controllers/tripGroupController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/join').post(protect, joinTripGroup);
router.route('/my').get(protect, getMyTripGroups);
router.route('/leave/:groupId').post(protect, leaveTripGroup);
router.route('/switch-to-auto/:groupId').post(protect, switchToAuto);

module.exports = router;
