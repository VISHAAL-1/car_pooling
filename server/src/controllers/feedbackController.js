const Feedback = require('../models/Feedback');

// @desc    Submit platform feedback
// @route   POST /api/feedback
// @access  Private
const submitFeedback = async (req, res) => {
    try {
        const { message } = req.body;

        if (!message) {
            return res.status(400).json({ message: 'Feedback message is required' });
        }

        const feedback = await Feedback.create({
            user: req.user._id,
            message
        });

        res.status(201).json(feedback);
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' });
    }
};

// @desc    Get all feedback
// @route   GET /api/feedback
// @access  Private/Admin
const getFeedback = async (req, res) => {
    try {
        const feedback = await Feedback.find()
            .populate('user', 'name email phone')
            .sort({ createdAt: -1 });

        res.json(feedback);
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server Error' });
    }
};

module.exports = { submitFeedback, getFeedback };
