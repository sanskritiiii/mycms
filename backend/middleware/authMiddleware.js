
const authMiddleware = (req, res, next) => {

    if (!req.session.user) {
        return res.status(401).json({
            success: false,
            message: 'Unauthorized. Please login first.'
        });
    }

    next();
};

module.exports = authMiddleware;
