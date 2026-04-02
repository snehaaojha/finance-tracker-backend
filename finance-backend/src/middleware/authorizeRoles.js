const AppError = require('../utils/appError');

// Usage: authorizeRoles('admin') or authorizeRoles('admin', 'analyst')
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(
          `Role '${req.user.role}' is not authorized to access this resource`,
          403
        )
      );
    }
    next();
  };
};

module.exports = authorizeRoles;
