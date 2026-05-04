const db = require('../config/db');
const stripe = require('../config/stripe');
const { generatePaymentReceipt } = require('../utils/generateReceipt');
const path = require('path');
const fs = require('fs-extra');

exports.confirmPayment = async (req, res) => {
  const { bookingId } = req.params;
  const { paymentIntentId } = req.body;
  
  try {
    const [payments] = await db.query('SELECT * FROM payments WHERE booking_id = ? AND stripe_payment_intent_id = ?', [bookingId, paymentIntentId]);
    if (payments.length === 0) return res.status(404).json({ success: false, message: 'Payment record not found' });
    
    const payment = payments[0];
    
    if (payment.status === 'success') {
      return res.status(400).json({ success: false, message: 'Payment already confirmed' });
    }
    
    const intent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (intent.status !== 'succeeded') {
        return res.status(400).json({ success: false, message: 'Payment not successful yet.' });
    }

    const [bookingData] = await db.query(`
      SELECT b.*, u.name as user_name, u.email as user_email, 
             r.room_number, r.type, r.floor, r.price_per_night, build.name as building_name
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN rooms r ON b.room_id = r.id
      JOIN buildings build ON r.building_id = build.id
      WHERE b.id = ?
    `, [bookingId]);
    
    if (!bookingData || bookingData.length === 0) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const b = bookingData[0];
    
    if (b.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    if (b.status !== 'approved') {
      return res.status(400).json({ 
        success: false, 
        message: `Booking status is '${b.status}', payment not allowed` 
      });
    }
    
    const checkIn = new Date(b.check_in);
    const checkOut = new Date(b.check_out);
    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const subtotal = Number(b.total_amount);
    
    const totalWithGst = Math.round(subtotal * 1.18 * 100) / 100;
    const receiptNumber = "RCP-" + new Date().getFullYear() + "-" + payment.id;
    const paidAt = new Date();
    
    const receiptData = {
      receiptNumber,
      transactionId: paymentIntentId,
      paidAt,
      user: { id: b.user_id, name: b.user_name, email: b.user_email },
      room: { room_number: b.room_number, type: b.type, floor: b.floor, building_name: b.building_name },
      booking: { id: b.id, check_in: b.check_in, check_out: b.check_out, nights, total_amount: b.total_amount },
      payment: { amount: subtotal, status: 'success' }
    };
    
    const { filePath, fileName } = await generatePaymentReceipt(receiptData);
    const relPath = path.relative(path.join(__dirname, '..'), filePath);

    const conn = await db.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query('UPDATE payments SET status = ?, paid_at = ?, receipt_path = ?, receipt_filename = ? WHERE id = ?', ['success', paidAt, relPath, fileName, payment.id]);
      await conn.query('UPDATE bookings SET status = ? WHERE id = ?', ['paid', bookingId]);
      await conn.query('UPDATE rooms SET status = ? WHERE id = ?', ['booked', b.room_id]);
      await conn.commit();
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }

    res.json({
      success: true,
      data: {
        transactionId: paymentIntentId,
        receiptUrl: `/api/payments/receipt/${bookingId}`,
        receiptNumber,
        grandTotal: totalWithGst,
        paidAt
      }
    });

  } catch (err) {
    console.error("Payment Confirmation Error:", err);
    res.status(500).json({ success: false, message: 'Server error during payment confirmation' });
  }
};

exports.getReceipt = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const [payments] = await db.query(`
      SELECT receipt_path, receipt_filename, user_id
      FROM payments
      WHERE booking_id = ? AND receipt_path IS NOT NULL
      ORDER BY status = 'success' DESC, paid_at DESC, id DESC
      LIMIT 1
    `, [bookingId]);
    
    if (payments.length === 0 || !payments[0].receipt_path) {
      return res.status(404).json({ success: false, message: 'Receipt not found' });
    }
    
    const payment = payments[0];
    
    if (req.user.role !== 'admin' && req.user.id !== payment.user_id) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }

    let fullPath = path.join(__dirname, '..', payment.receipt_path);

    if (!fs.existsSync(fullPath) && payment.receipt_filename) {
      fullPath = path.join(__dirname, '..', 'receipts', payment.receipt_filename);
    }

    if (!fs.existsSync(fullPath)) {
      return res.status(404).json({ success: false, message: 'Receipt file missing on server' });
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${payment.receipt_filename}"`);
    fs.createReadStream(fullPath).pipe(res);
  } catch (err) {
    console.error('getReceipt error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
