const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookings.controller');
const { verifyToken } = require('../middleware/auth');

router.post('/', verifyToken, bookingController.createBooking);
router.get('/my', verifyToken, bookingController.getMyBookings);

module.exports = router;