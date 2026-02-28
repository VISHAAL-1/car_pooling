const Ride = require('../models/Ride');

// @desc    Create a new ride
// @route   POST /api/rides
// @access  Private/Driver
const createRide = async (req, res) => {
    try {
        const { origin, destination, departureTime, totalSeats, pricePerSeat } = req.body;

        const ride = await Ride.create({
            driver: req.user._id,
            origin,
            destination,
            departureTime,
            totalSeats,
            availableSeats: totalSeats,
            pricePerSeat,
            status: 'scheduled'
        });

        res.status(201).json(ride);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all active rides (search & filter)
// @route   GET /api/rides
// @access  Public
const getRides = async (req, res) => {
    try {
        const { origin, destination, date } = req.query;

        let query = { status: 'scheduled', availableSeats: { $gt: 0 } };

        if (origin) {
            query.origin = { $regex: origin, $options: 'i' };
        }
        if (destination) {
            query.destination = { $regex: destination, $options: 'i' };
        }
        if (date) {
            // Assuming date is in YYYY-MM-DD
            const startDate = new Date(date);
            const endDate = new Date(date);
            endDate.setDate(endDate.getDate() + 1);
            query.departureTime = { $gte: startDate, $lt: endDate };
        }

        const rides = await Ride.find(query).populate('driver', 'name collegeId phone');
        res.json(rides);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get ride by ID
// @route   GET /api/rides/:id
// @access  Public
const getRideById = async (req, res) => {
    try {
        const ride = await Ride.findById(req.params.id).populate('driver', 'name collegeId phone email');

        if (ride) {
            res.json(ride);
        } else {
            res.status(404);
            throw new Error('Ride not found');
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get logged in driver's rides
// @route   GET /api/rides/myrides
// @access  Private/Driver
const getMyRides = async (req, res) => {
    try {
        const rides = await Ride.find({ driver: req.user._id }).sort({ departureTime: -1 });
        res.json(rides);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createRide,
    getRides,
    getRideById,
    getMyRides
};
