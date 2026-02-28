const mongoose = require('mongoose');

const bookingSchema = mongoose.Schema(
    {
        ride: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'Ride'
        },
        passenger: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User'
        },
        seatsBooked: {
            type: Number,
            required: true,
            default: 1
        },
        status: {
            type: String,
            enum: ['pending', 'confirmed', 'rejected', 'cancelled'],
            default: 'pending'
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Booking', bookingSchema);
