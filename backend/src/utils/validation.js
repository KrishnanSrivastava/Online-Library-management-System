const { body, validationResult } = require('express-validator');

// Validation middleware
const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors.array()
        });
    }
    next();
};

// User registration validation
const registerValidation = [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('phone')
        .optional({ checkFalsy: true })
        .isMobilePhone()
        .withMessage('Valid phone number is required'),
    validate
];

// User login validation
const loginValidation = [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
    validate
];

// Book validation
const bookValidation = [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('author').trim().notEmpty().withMessage('Author is required'),
    body('isbn').trim().notEmpty().withMessage('ISBN is required'),
    body('category_id').optional().isInt().withMessage('Valid category ID is required'),
    body('quantity').optional().isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    validate
];

// Issue book validation
const issueBookValidation = [
    body('book_id').isInt().withMessage('Valid book ID is required'),
    body('due_days').optional().isInt({ min: 1, max: 30 }).withMessage('Due days must be between 1 and 30'),
    validate
];

// Return book validation
const returnBookValidation = [
    body('issue_id').isInt().withMessage('Valid issue ID is required'),
    validate
];

// User update validation
const userUpdateValidation = [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('email').optional().isEmail().withMessage('Valid email is required'),
    body('phone').optional({ checkFalsy: true }).isMobilePhone().withMessage('Valid phone number is required'),
    validate
];

module.exports = {
    registerValidation,
    loginValidation,
    bookValidation,
    issueBookValidation,
    returnBookValidation,
    userUpdateValidation
};
