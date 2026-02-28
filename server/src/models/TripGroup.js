const mongoose = require('mongoose');

const tripGroupSchema = mongoose.Schema(
    {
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
        vehicleType: {
            type: String,
            enum: ['auto', 'cab'],
            required: [true, 'Please select auto or cab']
        },
        maxCapacity: {
            type: Number,
            required: true
        },
        members: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        }],
        status: {
            type: String,
            enum: ['forming', 'ready', 'completed', 'cancelled'],
            default: 'forming'
        }
    },
    {
        timestamps: true
    }
);

// Auto-set maxCapacity based on vehicleType before saving a new group
tripGroupSchema.pre('validate', function () {
    if (this.isNew) {
        if (this.vehicleType === 'auto') {
            this.maxCapacity = 3;
        } else if (this.vehicleType === 'cab') {
            this.maxCapacity = 4;
        }
    }

    // Update status to ready if full
    if (this.members.length >= this.maxCapacity) {
        this.status = 'ready';
    }
});

module.exports = mongoose.model('TripGroup', tripGroupSchema);
