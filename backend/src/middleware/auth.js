const jwt = require('jsonwebtoken');
require('dotenv').config();

// Middleware to authenticate JWT token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
        return res.status(401).json({ 
            success: false, 
            message: 'Access denied. No token provided.' 
        });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(403).json({ 
                success: false, 
                message: 'Invalid or expired token.' 
            });
        }

        req.user = decoded;
        next();
    });
};

// Middleware to check if user is admin
const isAdmin = (req, res, next) => {
    if (req.user.role !== 'admin') {
        return res.status(403).json({ 
            success: false, 
            message: 'Access denied. Admin privileges required.' 
        });
    }
    next();
};

// Middleware to check if user is admin or the user themselves
const isAdminOrSelf = (req, res, next) => {
    if (req.user.role === 'admin' || req.user.id === parseInt(req.params.id)) {
        next();
    } else {
        return res.status(403).json({ 
            success: false, 
            message: 'Access denied.' 
        });
    }
};

module.exports = {
    authenticateToken,
    isAdmin,
    isAdminOrSelf
};
