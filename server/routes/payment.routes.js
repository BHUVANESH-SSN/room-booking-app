const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const stripe = require('../config/stripe');
const db = require('../config/db');
const { verifyToken } = require('../middleware/auth');

router.post('/create-intent/:bookingId', verifyToken, async (req, res) => {
  try {
    const { bookingId } = req.params;
    
    // Check booking ownership & status
    const [bookings] = await db.query('SELECT * FROM bookings WHERE id = ? AND user_id = ?', [bookingId, req.user.id]);
    if (bookings.length === 0) return res.status(404).json({ success: false, message: 'Booking not found or not yours' });
    
    const booking = bookings[0];
    if (booking.status !== 'approved') return res.status(400).json({ success: false, message: 'Booking is not approved for payment' });

    // Ensure payment doesn't already exist
    const [existing] = await db.query('SELECT * FROM payments WHERE booking_id = ? AND status IN ("pending", "success")', [bookingId]);
    if (existing.length > 0 && existing[0].status === 'success') {
      return res.status(400).json({ success: false, message: 'Payment already made' });
    }

    const intentToUse = existing.length > 0 && existing[0].stripe_client_secret 
      ? existing[0] 
      : null;

    if (intentToUse) {
      return res.json({ success: true, clientSecret: intentToUse.stripe_client_secret });
    }

    // Create Intent
    const amountInPaise = Math.round(Number(booking.total_amount) * 100);
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInPaise,
      currency: 'inr',
      metadata: { bookingId: booking.id, userId: req.user.id }
    });

    await db.query(`
      INSERT INTO payments (booking_id, user_id, amount, stripe_payment_intent_id, stripe_client_secret)
      VALUES (?, ?, ?, ?, ?)
    `, [booking.id, req.user.id, booking.total_amount, paymentIntent.id, paymentIntent.client_secret]);

    res.json({ success: true, clientSecret: paymentIntent.client_secret });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/confirm/:bookingId', verifyToken, paymentController.confirmPayment);
router.get('/receipt/:bookingId', verifyToken, paymentController.getReceipt);

module.exports = router;