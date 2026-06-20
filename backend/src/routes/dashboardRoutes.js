const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { authenticateToken, isAdmin } = require('../middleware/auth');

// Admin only routes
router.get('/stats', authenticateToken, isAdmin, dashboardController.getDashboardStats);
router.get('/monthly-stats', authenticateToken, isAdmin, dashboardController.getMonthlyStats);
router.get('/category-stats', authenticateToken, isAdmin, dashboardController.getCategoryStats);

module.exports = router;
