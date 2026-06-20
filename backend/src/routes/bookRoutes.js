const express = require('express');
const router = express.Router();
const bookController = require('../controllers/bookController');
const { authenticateToken, isAdmin } = require('../middleware/auth');
const { bookValidation } = require('../utils/validation');

// Public routes
router.get('/', bookController.getAllBooks);
router.get('/categories', bookController.getCategories);
router.get('/:id', bookController.getBookById);

// Admin only routes
router.post('/', authenticateToken, isAdmin, bookValidation, bookController.createBook);
router.put('/:id', authenticateToken, isAdmin, bookValidation, bookController.updateBook);
router.delete('/:id', authenticateToken, isAdmin, bookController.deleteBook);
router.post('/categories', authenticateToken, isAdmin, bookController.createCategory);

module.exports = router;
