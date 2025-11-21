const express = require('express');
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const friendRoutes = require('./friendRoutes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/friends', friendRoutes);

module.exports = router;
