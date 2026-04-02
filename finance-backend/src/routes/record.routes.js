const express = require('express');
const router = express.Router();

const recordController = require('../controllers/record.controller');
const protect = require('../middleware/protect');

// All record routes require authentication
router.use(protect);

router.route('/')
  .post(recordController.createRecord)
  .get(recordController.getAllRecords);

router.route('/:id')
  .get(recordController.getRecordById)
  .put(recordController.updateRecord)
  .delete(recordController.deleteRecord);

module.exports = router;
