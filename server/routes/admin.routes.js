const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { verifyToken } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');

router.use(verifyToken, requireRole('admin'));

router.get('/bookings', adminController.getAllBookings);
router.patch('/bookings/:id/approve', adminController.approveBooking);
router.patch('/bookings/:id/reject', adminController.rejectBooking);
router.get('/users', adminController.getAllUsers);
router.patch('/users/:id/role', adminController.updateUserRole);
router.post('/rooms', adminController.createRoom);
router.patch('/rooms/:id', adminController.updateRoom);

module.exports = router;
