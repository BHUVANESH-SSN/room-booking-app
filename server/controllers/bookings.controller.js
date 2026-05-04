const db = require('../config/db');

exports.createBooking = async (req, res) => {
  const { room_id, check_in, check_out } = req.body;
  const user_id = req.user.id;

  try {
    // Basic date validation
    if (new Date(check_in) >= new Date(check_out)) {
      return res.status(400).json({ success: false, message: 'Check-out must be after check-in' });
    }

    const [duplicates] = await db.query(`
      SELECT id FROM bookings
      WHERE user_id = ? AND room_id = ? AND check_in = ? AND check_out = ?
      AND status IN ('pending', 'approved', 'paid')
      LIMIT 1
    `, [user_id, room_id, check_in, check_out]);

    if (duplicates.length > 0) {
      return res.status(400).json({ success: false, message: 'You already requested this room for these dates' });
    }

    // Check availability
    const [existing] = await db.query(`
      SELECT * FROM bookings 
      WHERE room_id = ? AND status IN ('approved', 'paid')
      AND (
        (check_in <= ? AND check_out >= ?) OR
        (check_in <= ? AND check_out >= ?) OR
        (check_in >= ? AND check_out <= ?)
      )
    `, [room_id, check_in, check_in, check_out, check_out, check_in, check_out]);

    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'Room implies conflicting booking dates' });
    }

    // Get room price
    const [rooms] = await db.query('SELECT price_per_night FROM rooms WHERE id = ?', [room_id]);
    if (rooms.length === 0) return res.status(404).json({ success: false, message: 'Room not found' });
    
    const price = rooms[0].price_per_night;
    const nights = Math.ceil((new Date(check_out) - new Date(check_in)) / (1000 * 60 * 60 * 24));
    const total_amount = price * nights;

    const [result] = await db.query(`
      INSERT INTO bookings (user_id, room_id, check_in, check_out, total_amount, status)
      VALUES (?, ?, ?, ?, ?, 'pending')
    `, [user_id, room_id, check_in, check_out, total_amount]);

    const [newBooking] = await db.query('SELECT * FROM bookings WHERE id = ?', [result.insertId]);

    res.status(201).json({ success: true, data: newBooking[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    const [bookings] = await db.query(`
      SELECT b.*, r.room_number, r.type as room_type, build.name as building_name,
             p.status as payment_status, p.receipt_filename
      FROM bookings b
      JOIN rooms r ON b.room_id = r.id
      JOIN buildings build ON r.building_id = build.id
      LEFT JOIN (
        SELECT p1.*
        FROM payments p1
        JOIN (
          SELECT booking_id, MAX(id) as id
          FROM payments
          GROUP BY booking_id
        ) latest ON latest.id = p1.id
      ) p ON b.id = p.booking_id
      WHERE b.user_id = ?
      ORDER BY b.created_at DESC
    `, [req.user.id]);

    res.json({ success: true, data: bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
