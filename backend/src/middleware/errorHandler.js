// Global error handling middleware
const errorHandler = (err, req, res, next) => {
    console.error('Error:', err);

    // Default error
    let error = {
        success: false,
        message: err.message || 'Internal server error',
        statusCode: err.statusCode || 500
    };

    // MySQL duplicate key error
    if (err.code === 'ER_DUP_ENTRY') {
        error.message = 'Duplicate entry. This record already exists.';
        error.statusCode = 409;
    }

    // MySQL foreign key constraint error
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
        error.message = 'Referenced record does not exist.';
        error.statusCode = 400;
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        error.message = 'Invalid token.';
        error.statusCode = 401;
    }

    if (err.name === 'TokenExpiredError') {
        error.message = 'Token expired.';
        error.statusCode = 401;
    }

    // Validation errors
    if (err.name === 'ValidationError') {
        error.message = err.message;
        error.statusCode = 400;
    }

    res.status(error.statusCode).json(error);
};

module.exports = errorHandler;
