const Message = require('../models/Message');

// @desc    Get messages for a group
// @route   GET /api/chat/:groupId
// @access  Private
const getMessages = async (req, res) => {
    try {
        const messages = await Message.find({ tripGroupId: req.params.groupId })
            .populate('sender', 'name')
            .sort({ createdAt: 1 });

        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Send a new message
// @route   POST /api/chat
// @access  Private
const sendMessage = async (req, res) => {
    try {
        const { tripGroupId, text } = req.body;

        if (!tripGroupId || !text) {
            return res.status(400).json({ message: 'tripGroupId and text are required' });
        }

        const message = await Message.create({
            tripGroupId,
            sender: req.user._id,
            text
        });

        const fullMessage = await Message.findById(message._id).populate('sender', 'name');

        res.status(201).json(fullMessage);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getMessages,
    sendMessage
};
