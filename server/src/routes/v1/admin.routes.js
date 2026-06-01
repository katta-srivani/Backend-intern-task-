const express = require('express');
const { listUsers } = require('../../controllers/admin.controller');
const { authenticate, authorize } = require('../../middleware/auth');

const router = express.Router();

router.get('/users', authenticate, authorize('admin'), listUsers);

module.exports = router;

