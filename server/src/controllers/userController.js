const User = require('../models/User');

// @desc    Rate a user
// @route   POST /api/users/:id/rate
// @access  Private
const rateUser = async (req, res) => {
    try {
        const { score } = req.body;
        const targetUserId = req.params.id;
        const raterId = req.user._id;

        if (targetUserId.toString() === raterId.toString()) {
            res.status(400);
            throw new Error('You cannot rate yourself');
        }

        if (score < 1 || score > 5) {
            res.status(400);
            throw new Error('Score must be between 1 and 5');
        }

        const user = await User.findById(targetUserId);
        if (!user) {
            res.status(404);
            throw new Error('User not found');
        }

        const existingRatingIndex = user.ratings.findIndex(r => r.rater.toString() === raterId.toString());

        if (existingRatingIndex !== -1) {
            user.ratings[existingRatingIndex].score = Number(score);
        } else {
            user.ratings.push({ rater: raterId, score: Number(score) });
        }

        // Recalculate average
        const totalScore = user.ratings.reduce((acc, curr) => acc + curr.score, 0);
        user.totalRatings = user.ratings.length;
        user.averageRating = totalScore / user.totalRatings;

        await user.save();

        res.json({ message: 'Rating submitted successfully', averageRating: user.averageRating, totalRatings: user.totalRatings });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user profile
// @route   GET /api/users/:id
// @access  Private
const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password -isAdmin -ratings');
        if (!user) {
            res.status(404);
            throw new Error('User not found');
        }
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    rateUser,
    getUserProfile
};
