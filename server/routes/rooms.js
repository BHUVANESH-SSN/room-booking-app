const express = require('express');
const router = express.Router();
const roomController = require('../controllers/rooms');
const { verifyToken } = require('../middleware/auth');

// Optional auth to differentiate guest vs logged in vs VIP
const optionalAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (token) {
    try {
      req.user = require('jsonwebtoken').verify(token, process.env.JWT_SECRET);
    } catch(e) {}
  }
  next();
};

router.get('/', optionalAuth, roomController.getRooms);
router.get('/:id', optionalAuth, roomController.getRoomById);

module.exports = router;