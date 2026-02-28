const User = require('../models/User');
const TripGroup = require('../models/TripGroup');

// @desc    Get all users (excluding admins)
// @route   GET /api/admin/users
// @access  Private/Admin
const getAllUsers = async (req, res) => {
    try {
        // Find users where isAdmin is explicitly false, or where the field doesn't exist yet (older accounts)
        const users = await User.find({ isAdmin: { $ne: true } }).select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a user and cascade their group memberships
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);

        if (user) {
            if (user.isAdmin) {
                res.status(400);
                throw new Error('Cannot delete admin users');
            }

            // Remove user from any Trip Groups they belong to
            const activeGroups = await TripGroup.find({ members: user._id });

            for (const group of activeGroups) {
                group.members = group.members.filter(memberId => memberId.toString() !== user._id.toString());
                if (group.members.length === 0) {
                    await TripGroup.findByIdAndDelete(group._id); // Delete empty groups
                } else {
                    if (group.status === 'ready') group.status = 'forming'; // Downgrade if no longer full
                    await group.save();
                }
            }

            // Delete the user by soft-deleting
            user.isTerminated = true;
            await user.save();

            res.json({ message: 'User terminated completely' });
        } else {
            res.status(404);
            throw new Error('User not found');
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get active users who share a phone number with a terminated user
// @route   GET /api/admin/flagged-numbers
// @access  Private/Admin
const getFlaggedNumbers = async (req, res) => {
    try {
        // 1. Find all terminated users with phone numbers
        const terminatedUsers = await User.find({ isTerminated: true, phone: { $exists: true, $ne: 'N/A', $ne: '' } });
        const terminatedPhones = terminatedUsers.map(u => u.phone);

        if (terminatedPhones.length === 0) {
            return res.json([]);
        }

        // 2. Find active users who have those phone numbers
        const flaggedActiveUsers = await User.find({
            isTerminated: false,
            phone: { $in: terminatedPhones },
            isAdmin: { $ne: true }
        }).select('-password');

        res.json(flaggedActiveUsers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAllUsers,
    deleteUser,
    getFlaggedNumbers
};
