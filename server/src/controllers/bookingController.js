const Booking = require('../models/Booking');
const Ride = require('../models/Ride');

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private/Passenger
const createBooking = async (req, res) => {
    try {
        const { rideId, seatsBooked } = req.body;

        const ride = await Ride.findById(rideId);

        if (!ride) {
            res.status(404);
            throw new Error('Ride not found');
        }

        if (ride.driver.toString() === req.user._id.toString()) {
            res.status(400);
            throw new Error('Drivers cannot book their own rides');
        }

        if (ride.availableSeats < seatsBooked) {
            res.status(400);
            throw new Error('Not enough seats available');
        }

        const booking = await Booking.create({
            ride: rideId,
            passenger: req.user._id,
            seatsBooked,
            status: 'confirmed'
        });

        // Reduce available seats
        ride.availableSeats -= seatsBooked;
        await ride.save();

        res.status(201).json(booking);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get logged in user bookings
// @route   GET /api/bookings/mybookings
// @access  Private
const getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({ passenger: req.user._id })
            .populate({
                path: 'ride',
                populate: {
                    path: 'driver',
                    select: 'name phone'
                }
            });
        res.json(bookings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createBooking,
    getMyBookings
};
