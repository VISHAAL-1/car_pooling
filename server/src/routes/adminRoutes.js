const express = require('express');
const router = express.Router();
const { getAllUsers, deleteUser, getFlaggedNumbers } = require('../controllers/adminController');
const { getPendingReports, verifyReport, rejectReport } = require('../controllers/reportController');
const { protect, admin } = require('../middlewares/authMiddleware');

router.route('/users').get(protect, admin, getAllUsers);
router.route('/users/:id').delete(protect, admin, deleteUser);
router.route('/flagged-numbers').get(protect, admin, getFlaggedNumbers);
router.route('/reports/pending').get(protect, admin, getPendingReports);
router.route('/reports/:id/verify').post(protect, admin, verifyReport);
router.route('/reports/:id/reject').post(protect, admin, rejectReport);

module.exports = router;
