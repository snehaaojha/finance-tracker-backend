const userService = require('../services/user.service');
const AppError = require('../utils/appError');

const getAllUsers = async (req, res, next) => {
  try {
    const users = await userService.getAllUsers();
    res.status(200).json({ success: true, count: users.length, users });
  } catch (err) {
    next(err);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Admin can access any user; others can only access themselves
    if (req.user.role !== 'admin' && req.user.id !== id) {
      return next(new AppError('Access denied', 403));
    }

    const user = await userService.getUserById(id);
    res.status(200).json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const user = await userService.updateStatus(req.params.id, status);
    res.status(200).json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

const updateRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    const user = await userService.updateRole(req.params.id, role);
    res.status(200).json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllUsers, getUserById, updateStatus, updateRole };
