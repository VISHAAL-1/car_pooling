const express = require('express');
const router = express.Router();
const { createRide, getRides, getRideById, getMyRides } = require('../controllers/rideController');
const { protect } = require('../middlewares/authMiddleware');
const { driverOnly } = require('../middlewares/roleMiddleware');

router.route('/')
    .get(getRides)
    .post(protect, driverOnly, createRide);

router.route('/myrides').get(protect, driverOnly, getMyRides);

router.route('/:id').get(getRideById);

module.exports = router;
