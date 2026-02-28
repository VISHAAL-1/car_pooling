const Report = require('../models/Report');
const User = require('../models/User');
const TripGroup = require('../models/TripGroup');

// @desc    Submit a new report against a user
// @route   POST /api/reports
// @access  Private
const submitReport = async (req, res) => {
    try {
        const { reportedUserId, tripGroupId, reason } = req.body;
        const reporterId = req.user._id;

        // Ensure not reporting self
        if (reporterId.toString() === reportedUserId.toString()) {
            res.status(400);
            throw new Error('You cannot report yourself');
        }

        // Verify the TripGroup exists and both users are/were in it
        const tripGroup = await TripGroup.findById(tripGroupId);
        if (!tripGroup) {
            res.status(404);
            throw new Error('Trip Group not found');
        }

        // Check if report already exists for this exact scenario
        const existingReport = await Report.findOne({
            reporter: reporterId,
            reportedUser: reportedUserId,
            tripGroup: tripGroupId
        });

        if (existingReport) {
            res.status(400);
            throw new Error('You have already reported this user for this trip');
        }

        const report = await Report.create({
            reporter: reporterId,
            reportedUser: reportedUserId,
            tripGroup: tripGroupId,
            reason
        });

        res.status(201).json(report);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all pending reports for Admin
// @route   GET /api/admin/reports/pending
// @access  Private/Admin
const getPendingReports = async (req, res) => {
    try {
        const reports = await Report.find({ status: 'pending' })
            .populate('reporter', 'name email phone')
            .populate('reportedUser', 'name email phone')
            .populate('tripGroup', 'origin destination departureTime maxCapacity vehicleType')
            .sort({ createdAt: -1 });

        res.json(reports);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Verify a report (Admin only)
// @route   POST /api/admin/reports/:id/verify
// @access  Private/Admin
const verifyReport = async (req, res) => {
    try {
        const report = await Report.findById(req.params.id);

        if (!report) {
            res.status(404);
            throw new Error('Report not found');
        }

        if (report.status !== 'pending') {
            res.status(400);
            throw new Error(`Report is already ${report.status}`);
        }

        report.status = 'verified';
        await report.save();

        // Increment the offender's verified reports count
        const offender = await User.findById(report.reportedUser);
        if (offender && !offender.isAdmin) {
            offender.verifiedReportsCount += 1;

            // --- TERMINATION LOGIC ---
            // Rule 1: 5 Lifetime Reports
            let shouldTerminate = false;
            if (offender.verifiedReportsCount >= 5) {
                shouldTerminate = true;
            } else {
                // Rule 2: 2 Reports within 7 Days
                const sevenDaysAgo = new Date();
                sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

                const recentReportsCount = await Report.countDocuments({
                    reportedUser: offender._id,
                    status: 'verified',
                    updatedAt: { $gte: sevenDaysAgo }
                });

                if (recentReportsCount >= 2) {
                    shouldTerminate = true;
                }
            }

            if (shouldTerminate) {
                offender.isTerminated = true;

                // Cascade: Kick from active groups
                const activeGroups = await TripGroup.find({ members: offender._id });
                for (const group of activeGroups) {
                    group.members = group.members.filter(memberId => memberId.toString() !== offender._id.toString());
                    if (group.members.length === 0) {
                        await TripGroup.findByIdAndDelete(group._id);
                    } else {
                        if (group.status === 'ready') group.status = 'forming';
                        await group.save();
                    }
                }
            }

            await offender.save();
        }

        res.json({ message: 'Report verified successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Reject a report (Admin only)
// @route   POST /api/admin/reports/:id/reject
// @access  Private/Admin
const rejectReport = async (req, res) => {
    try {
        const report = await Report.findById(req.params.id);

        if (!report) {
            res.status(404);
            throw new Error('Report not found');
        }

        if (report.status !== 'pending') {
            res.status(400);
            throw new Error(`Report is already ${report.status}`);
        }

        report.status = 'rejected';
        await report.save();

        res.json({ message: 'Report rejected successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    submitReport,
    getPendingReports,
    verifyReport,
    rejectReport
};
