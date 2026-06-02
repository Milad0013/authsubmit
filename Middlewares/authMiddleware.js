// authMiddleware.js

const jwt = require('jsonwebtoken');

// Middleware function to authenticate user
const authMiddleware = (requiredRoles) => {
    return (req, res, next) => {
        // Get token from cookies
        const token = req.cookies.token;
        // Check if token is present
        console.log(token);
        if (!token) {
            return res.redirect('/login');
        }
        try {
            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            // Attach user object to request for use in subsequent middleware/routes
            console.log(decoded);
            console.log(requiredRoles);
            console.log(decoded.role[0]);
            console.log(requiredRoles.includes(decoded.role[0]))
            // Check if user role is included in the requiredRoles array
            if (requiredRoles.includes(decoded.role[0])) {
                req.user = decoded;
                // Proceed to the next middleware or route handler
                next();
            } else {
                // If user role is not authorized, return 403 Forbidden
                console.log('Unauthorized')
                return res.redirect('/login')
            }
        } catch (error) {
            console.error('Authentication error:', error.message);
            return res.status(401).json({ message: 'Invalid authorization token' });
        }
    };
};

module.exports = authMiddleware;
