const express = require('express');
const router = express.Router();

const authController = require('../controllers/auth.controller');
const userController = require('../controllers/user.controller');
const protect = require('../middleware/protect');
const authorizeRoles = require('../middleware/authorizeRoles');

// Public routes
router.post('/register', (req, res, next) => {
  console.log("✅ REGISTER ROUTE HIT");
  next();
}, authController.register);
router.post('/login', authController.login);

// Protected routes
router.use(protect);

router.get('/', authorizeRoles('admin'), userController.getAllUsers);
router.get('/:id', userController.getUserById); // self or admin — enforced in controller
router.put('/:id/status', authorizeRoles('admin'), userController.updateStatus);
router.put('/:id/role', authorizeRoles('admin'), userController.updateRole);

module.exports = router;
