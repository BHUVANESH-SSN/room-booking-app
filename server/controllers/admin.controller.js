const db = require('../config/db');

const updateBookingStatus = async (id, status, admin_note) => {
  try {
    await db.query('UPDATE bookings SET status = ?, admin_note = ? WHERE id = ?', [status, admin_note, id]);
  } catch (err) {
    if (err.code !== 'ER_BAD_FIELD_ERROR') throw err;
    await db.query('UPDATE bookings SET status = ? WHERE id = ?', [status, id]);
  }
};

exports.getAllBookings = async (req, res) => {
  try {
    const { status } = req.query;
    let query = `
      SELECT b.*, u.name as user_name, u.email as user_email, 
             r.room_number, build.name as building_name
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN rooms r ON b.room_id = r.id
      JOIN buildings build ON r.building_id = build.id
    `;
    const params = [];
    
    if (status && status !== 'all') {
      query += ` WHERE b.status = ?`;
      params.push(status);
    }
    
    query += ` ORDER BY b.created_at DESC`;

    const [bookings] = await db.query(query, params);
    res.json({ success: true, data: bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.approveBooking = async (req, res) => {
  try {
    const { admin_note } = req.body;
    const { id } = req.params;
    
    await updateBookingStatus(id, 'approved', admin_note);
    res.json({ success: true, message: 'Booking approved' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.rejectBooking = async (req, res) => {
  try {
    const { admin_note } = req.body;
    const { id } = req.params;
    
    await updateBookingStatus(id, 'rejected', admin_note);
    res.json({ success: true, message: 'Booking rejected' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const [users] = await db.query(`
      SELECT id, name, email, role, created_at,
      (SELECT COUNT(*) FROM bookings WHERE user_id = users.id) as bookings_count
      FROM users
      ORDER BY created_at DESC
    `);
    res.json({ success: true, data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    
    if (role === 'admin') return res.status(400).json({ success: false, message: 'Cannot set admin role here' });
    if (!['user', 'vip'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }
    
    await db.query('UPDATE users SET role = ? WHERE id = ?', [role, id]);
    res.json({ success: true, message: 'User role updated' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.createRoom = async (req, res) => {
  try {
    const {
      room_number,
      building_id,
      building_name,
      type,
      price_per_night,
      floor,
      is_vip,
      description
    } = req.body;

    let resolvedBuildingId = building_id;

    if (!resolvedBuildingId && building_name) {
      const [existingBuildings] = await db.query('SELECT id FROM buildings WHERE name = ?', [building_name]);

      if (existingBuildings.length > 0) {
        resolvedBuildingId = existingBuildings[0].id;
      } else {
        const [buildingResult] = await db.query(
          'INSERT INTO buildings (name, description) VALUES (?, ?)',
          [building_name, `${building_name} building`]
        );
        resolvedBuildingId = buildingResult.insertId;
      }
    }

    if (!room_number || !resolvedBuildingId || !type || !price_per_night) {
      return res.status(400).json({ success: false, message: 'Room number, building, type, and price are required' });
    }

    const [result] = await db.query(`
      INSERT INTO rooms (building_id, room_number, type, price_per_night, floor, description, is_vip)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      resolvedBuildingId,
      room_number,
      type,
      price_per_night,
      floor || 1,
      description || null,
      is_vip ? 1 : 0
    ]);

    const [rooms] = await db.query(`
      SELECT r.*, b.name as building_name
      FROM rooms r
      JOIN buildings b ON r.building_id = b.id
      WHERE r.id = ?
    `, [result.insertId]);

    res.status(201).json({ success: true, data: rooms[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateRoom = async (req, res) => {
  try {
    const { id } = req.params;
    const allowedFields = ['type', 'price_per_night', 'floor', 'description', 'is_vip', 'status'];
    const updates = [];
    const params = [];

    allowedFields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        updates.push(`${field} = ?`);
        params.push(field === 'is_vip' ? (req.body[field] ? 1 : 0) : req.body[field]);
      }
    });

    if (updates.length === 0) {
      return res.status(400).json({ success: false, message: 'No valid room fields provided' });
    }

    params.push(id);
    await db.query(`UPDATE rooms SET ${updates.join(', ')} WHERE id = ?`, params);

    const [rooms] = await db.query(`
      SELECT r.*, b.name as building_name
      FROM rooms r
      JOIN buildings b ON r.building_id = b.id
      WHERE r.id = ?
    `, [id]);

    if (rooms.length === 0) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    res.json({ success: true, data: rooms[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
