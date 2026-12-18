const express = require('express');
const router = express.Router();
const User = require('../models/User');
const WasteReport = require('../models/WasteReport');
const { protect } = require('../middleware/auth');

// @route   GET /api/points/leaderboard
// @desc    Get points leaderboard
// @access  Private
router.get('/leaderboard', protect, async (req, res) => {
  try {
    const users = await User.find()
      .select('name points role totalReports totalCleaned')
      .sort('-points')
      .limit(20);

    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// @route   GET /api/points/history
// @desc    Get user's points history from completed reports
// @access  Private
router.get('/history', protect, async (req, res) => {
  try {
    const isReporter = req.user.role === 'user';
    const query = isReporter
      ? { user: req.user.id, status: 'completed' }
      : { acceptedBy: req.user.id, status: 'completed' };

    const reports = await WasteReport.find(query)
      .select('userPoints cleanerPoints paymentAmount status completedAt createdAt')
      .sort('-completedAt');

    const history = reports.map((r) => ({
      _id: r._id,
      pointsAwarded: isReporter ? (r.userPoints || 0) : (r.cleanerPoints || 0),
      paymentAmount: r.paymentAmount,
      status: r.status,
      completedAt: r.completedAt || r.createdAt
    }));

    const totalPoints = history.reduce((sum, item) => sum + item.pointsAwarded, 0);

    res.json({
      success: true,
      data: {
        totalPoints,
        history
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;
