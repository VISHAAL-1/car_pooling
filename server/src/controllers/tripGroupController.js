const TripGroup = require('../models/TripGroup');

// @desc    Join or create a TripGroup
// @route   POST /api/tripgroups/join
// @access  Private
const joinTripGroup = async (req, res) => {
    try {
        const { origin, destination, vehicleType, departureTime } = req.body;
        const userId = req.user._id;

        // Build query to find matching group
        // A matching group: Same origin, same destination, same vehicle type, 
        // status is 'forming', and departureTime is approximately the same (+/- 15 minutes)
        const targetDate = new Date(departureTime);
        const fifteenMinsBefore = new Date(targetDate.getTime() - 15 * 60 * 1000);
        const fifteenMinsAfter = new Date(targetDate.getTime() + 15 * 60 * 1000);

        let group = await TripGroup.findOne({
            origin: { $regex: new RegExp(`^${origin}$`, 'i') },
            destination: { $regex: new RegExp(`^${destination}$`, 'i') },
            vehicleType,
            status: 'forming',
            departureTime: { $gte: fifteenMinsBefore, $lte: fifteenMinsAfter },
            $expr: { $lt: [{ $size: "$members" }, "$maxCapacity"] } // Must have space
        });

        if (group) {
            // Check if user is already in this group
            if (group.members.includes(userId)) {
                return res.status(400).json({ message: 'You are already in a matching group for this time.' });
            }

            // Add user to existing group
            group.members.push(userId);
            await group.save(); // pre-validate hook will change status to 'ready' if full
            return res.status(200).json(group);
        } else {
            // Create new group
            const newGroup = await TripGroup.create({
                origin,
                destination,
                vehicleType,
                departureTime: targetDate, // Uses the exact time user requested as anchor
                members: [userId]
            });
            return res.status(201).json(newGroup);
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get logged in user's TripGroups
// @route   GET /api/tripgroups/my
// @access  Private
const getMyTripGroups = async (req, res) => {
    try {
        const groups = await TripGroup.find({ members: req.user._id })
            .populate('members', 'name email phone verifiedReportsCount averageRating totalRatings')
            .sort({ departureTime: -1 });

        res.json(groups);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Leave a TripGroup
// @route   POST /api/tripgroups/leave/:groupId
// @access  Private
const leaveTripGroup = async (req, res) => {
    try {
        const group = await TripGroup.findById(req.params.groupId);

        if (!group) {
            res.status(404);
            throw new Error('Trip Group not found');
        }

        if (!group.members.includes(req.user._id)) {
            res.status(400);
            throw new Error('You are not a member of this group');
        }

        // Remove user
        group.members = group.members.filter(member => member.toString() !== req.user._id.toString());

        if (group.members.length === 0) {
            // If last member leaves, cancel/delete the group
            await TripGroup.findByIdAndDelete(req.params.groupId);
            return res.json({ message: 'Group removed as it became empty' });
        } else {
            // If group was full ('ready'), change back to 'forming'
            if (group.status === 'ready') {
                group.status = 'forming';
            }
            await group.save();
            return res.json({ message: 'Left group successfully', group });
        }

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Switch a Cab group to Auto
// @route   POST /api/tripgroups/switch-to-auto/:groupId
// @access  Private
const switchToAuto = async (req, res) => {
    try {
        const group = await TripGroup.findById(req.params.groupId);

        if (!group) {
            res.status(404);
            throw new Error('Trip Group not found');
        }

        if (!group.members.includes(req.user._id)) {
            res.status(400);
            throw new Error('You are not a member of this group');
        }

        if (group.vehicleType !== 'cab') {
            res.status(400);
            throw new Error('Group is not a cab');
        }

        if (group.members.length > 3) {
            res.status(400);
            throw new Error('Cannot switch to auto with more than 3 members');
        }

        group.vehicleType = 'auto';
        group.maxCapacity = 3;

        if (group.members.length >= 3) {
            group.status = 'ready';
        }

        await group.save();
        res.json({ message: 'Switched to Auto successfully', group });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    joinTripGroup,
    getMyTripGroups,
    leaveTripGroup,
    switchToAuto
};
