const mongoose = require('mongoose');

const rideSchema = mongoose.Schema(
    {
        driver: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User'
        },
        origin: {
            type: String,
            required: [true, 'Please add an origin']
        },
        destination: {
            type: String,
            required: [true, 'Please add a destination']
        },
        departureTime: {
            type: Date,
            required: [true, 'Please add departure time']
        },
        totalSeats: {
            type: Number,
            required: [true, 'Please add total seats']
        },
        availableSeats: {
            type: Number,
            required: [true, 'Please add available seats']
        },
        pricePerSeat: {
            type: Number,
            default: 0
        },
        status: {
            type: String,
            enum: ['scheduled', 'active', 'completed', 'cancelled'],
            default: 'scheduled'
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model('Ride', rideSchema);
