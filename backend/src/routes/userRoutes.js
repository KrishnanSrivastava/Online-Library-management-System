const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateToken, isAdmin } = require('../middleware/auth');
const { userUpdateValidation } = require('../utils/validation');

// Admin only routes
router.get('/', authenticateToken, isAdmin, userController.getAllUsers);
router.get('/:id', authenticateToken, isAdmin, userController.getUserById);
router.put('/:id', authenticateToken, isAdmin, userUpdateValidation, userController.updateUser);
router.delete('/:id', authenticateToken, isAdmin, userController.deleteUser);
router.put('/:id/password', authenticateToken, isAdmin, userController.changeUserPassword);

module.exports = router;
