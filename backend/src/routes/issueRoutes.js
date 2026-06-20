const express = require('express');
const router = express.Router();
const issueController = require('../controllers/issueController');
const { authenticateToken, isAdmin } = require('../middleware/auth');
const { issueBookValidation, returnBookValidation } = require('../utils/validation');

// User routes
router.post('/issue', authenticateToken, issueBookValidation, issueController.issueBook);
router.post('/return', authenticateToken, returnBookValidation, issueController.returnBook);
router.get('/my-books', authenticateToken, issueController.getUserBorrowedBooks);
router.get('/history', authenticateToken, issueController.getUserBorrowHistory);
router.get('/fines', authenticateToken, issueController.getUserFineStatus);
router.post('/pay-fine', authenticateToken, issueController.payFine);

// Admin routes
router.get('/active', authenticateToken, isAdmin, issueController.getAllActiveIssues);
router.get('/overdue', authenticateToken, isAdmin, issueController.getOverdueBooks);

module.exports = router;
