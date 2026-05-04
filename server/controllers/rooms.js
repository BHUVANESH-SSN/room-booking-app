const db = require('../config/db');

exports.getRooms = async (req, res) => {
  try {
    const { building_id, type } = req.query;
    const isVipOrAdmin = req.user && (req.user.role === 'admin' || req.user.role === 'vip');
    let query = `
      SELECT r.*, b.name as building_name 
      FROM rooms r 
      JOIN buildings b ON r.building_id = b.id
    `;
    const conditions = [];
    const params = [];
    
    if (!isVipOrAdmin) {
      conditions.push('r.is_vip = FALSE');
    }

    if (building_id) {
      conditions.push('r.building_id = ?');
      params.push(building_id);
    }

    if (type) {
      conditions.push('r.type = ?');
      params.push(type);
    }

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }
    
    query += ` ORDER BY b.name, r.room_number`;

    const [rooms] = await db.query(query, params);
    res.json({ success: true, data: rooms });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getRoomById = async (req, res) => {
  try {
    const [rooms] = await db.query('SELECT r.*, b.name as building_name FROM rooms r JOIN buildings b ON r.building_id = b.id WHERE r.id = ?', [req.params.id]);
    if (rooms.length === 0) return res.status(404).json({ success: false, message: 'Room not found' });
    
    const room = rooms[0];
    const isVipOrAdmin = req.user && (req.user.role === 'admin' || req.user.role === 'vip');
    if (room.is_vip && !isVipOrAdmin) return res.status(403).json({ success: false, message: 'Forbidden' });

    res.json({ success: true, data: room });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
