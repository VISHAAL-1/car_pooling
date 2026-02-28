const driverOnly = (req, res, next) => {
    if (req.user && req.user.role === 'driver') {
        next();
    } else {
        res.status(403);
        throw new Error('Not authorized as a driver');
    }
};

module.exports = { driverOnly };
