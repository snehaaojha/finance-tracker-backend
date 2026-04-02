const Record = require('../models/record.model');
const AppError = require('../utils/appError');

/**
 * Build a query filter from request params.
 * Admin sees all records; others see only their own.
 */
const buildFilter = (reqUser, query) => {
  const filter = {};

  // Scope to user unless admin
  if (reqUser.role !== 'admin') {
    filter.user = reqUser.id;
  }

  if (query.type) filter.type = query.type;
  if (query.category) filter.category = new RegExp(query.category, 'i');

  if (query.from || query.to) {
    filter.date = {};
    if (query.from) filter.date.$gte = new Date(query.from);
    if (query.to) filter.date.$lte = new Date(query.to);
  }

  return filter;
};

const createRecord = async (data, userId) => {
  return Record.create({ ...data, user: userId });
};

const getAllRecords = async (reqUser, query) => {
  const filter = buildFilter(reqUser, query);
  return Record.find(filter)
    .populate('user', 'name email')
    .sort({ date: -1 });
};

const getRecordById = async (id, reqUser) => {
  const record = await Record.findById(id).populate('user', 'name email');
  if (!record) throw new AppError('Record not found', 404);

  if (reqUser.role !== 'admin' && record.user._id.toString() !== reqUser.id) {
    throw new AppError('You do not have permission to access this record', 403);
  }

  return record;
};

const updateRecord = async (id, data, reqUser) => {
  const record = await Record.findById(id);
  if (!record) throw new AppError('Record not found', 404);

  if (reqUser.role !== 'admin' && record.user.toString() !== reqUser.id) {
    throw new AppError('You do not have permission to update this record', 403);
  }

  // Prevent reassigning ownership
  delete data.user;

  Object.assign(record, data);
  await record.save();

  return record.populate('user', 'name email');
};

const deleteRecord = async (id, reqUser) => {
  const record = await Record.findById(id);
  if (!record) throw new AppError('Record not found', 404);

  if (reqUser.role !== 'admin' && record.user.toString() !== reqUser.id) {
    throw new AppError('You do not have permission to delete this record', 403);
  }

  await record.deleteOne();
};

module.exports = {
  createRecord,
  getAllRecords,
  getRecordById,
  updateRecord,
  deleteRecord,
};
