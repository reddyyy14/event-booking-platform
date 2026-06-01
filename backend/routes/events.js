const express = require('express');
const db = require('../db');
const { validateEvent } = require('../middleware/validate');
const { authenticateToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

// 1. Get All Events (Public - with optional search and category filters)
router.get('/', async (req, res) => {
  const { category, search } = req.query;
  let sql = 'SELECT * FROM events';
  const params = [];
  let paramCount = 1;
  const conditions = [];

  if (category) {
    conditions.push(`category = $${paramCount}`);
    params.push(category);
    paramCount++;
  }

  if (search) {
    // ILIKE for PostgreSQL, or LIKE with LOWER for SQLite compatibility
    const isSQLite = db.getDbType() === 'sqlite';
    if (isSQLite) {
      conditions.push(`LOWER(title) LIKE LOWER($${paramCount})`);
    } else {
      conditions.push(`title ILIKE $${paramCount}`);
    }
    params.push(`%${search}%`);
    paramCount++;
  }

  if (conditions.length > 0) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }

  // Sort events by date ascending (closest events first)
  sql += ' ORDER BY date ASC';

  try {
    const result = await db.query(sql, params);
    res.status(200).json({ events: result.rows });
  } catch (err) {
    console.error('❌ Get Events Error:', err.message);
    res.status(500).json({ message: 'Error retrieving events from database.' });
  }
});

// 2. Get Single Event Details (Public)
router.get('/:id', async (req, res) => {
  const eventId = parseInt(req.params.id, 10);
  if (isNaN(eventId)) {
    return res.status(400).json({ message: 'Invalid Event ID format.' });
  }

  try {
    const result = await db.query('SELECT * FROM events WHERE id = $1', [eventId]);
    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Event not found.' });
    }
    res.status(200).json({ event: result.rows[0] });
  } catch (err) {
    console.error('❌ Get Event Detail Error:', err.message);
    res.status(500).json({ message: 'Error fetching event details.' });
  }
});

// 3. Create Event (Admin Only)
router.post('/', authenticateToken, isAdmin, validateEvent, async (req, res) => {
  const { title, description, date, time, location, price, total_tickets, image_url, category } = req.body;
  const cleanImageUrl = image_url || 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=600&q=80'; // fallback placeholder

  try {
    const result = await db.query(
      `INSERT INTO events 
       (title, description, date, time, location, price, total_tickets, available_tickets, image_url, category) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) 
       RETURNING *`,
      [
        title, 
        description, 
        date, 
        time, 
        location, 
        parseFloat(price), 
        parseInt(total_tickets, 10), 
        parseInt(total_tickets, 10), // available_tickets starts as equal to total_tickets
        cleanImageUrl, 
        category
      ]
    );

    res.status(201).json({
      message: 'Event created successfully!',
      event: result.rows[0]
    });
  } catch (err) {
    console.error('❌ Create Event Error:', err.message);
    res.status(500).json({ message: 'Failed to create event.' });
  }
});

// 4. Update Event (Admin Only)
router.put('/:id', authenticateToken, isAdmin, validateEvent, async (req, res) => {
  const eventId = parseInt(req.params.id, 10);
  if (isNaN(eventId)) {
    return res.status(400).json({ message: 'Invalid Event ID format.' });
  }

  const { title, description, date, time, location, price, total_tickets, image_url, category } = req.body;

  try {
    // 1. Check if event exists
    const eventCheck = await db.query('SELECT * FROM events WHERE id = $1', [eventId]);
    if (eventCheck.rowCount === 0) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    const currentEvent = eventCheck.rows[0];
    
    // 2. Adjust available tickets if total tickets count has changed
    const ticketsDiff = parseInt(total_tickets, 10) - currentEvent.total_tickets;
    let newAvailableTickets = currentEvent.available_tickets + ticketsDiff;
    
    if (newAvailableTickets < 0) {
      return res.status(400).json({ 
        message: 'Cannot reduce total tickets. Too many tickets are already booked.' 
      });
    }

    const cleanImageUrl = image_url || currentEvent.image_url;

    // 3. Perform update
    const result = await db.query(
      `UPDATE events 
       SET title = $1, description = $2, date = $3, time = $4, location = $5, 
           price = $6, total_tickets = $7, available_tickets = $8, image_url = $9, category = $10
       WHERE id = $11
       RETURNING *`,
      [
        title,
        description,
        date,
        time,
        location,
        parseFloat(price),
        parseInt(total_tickets, 10),
        newAvailableTickets,
        cleanImageUrl,
        category,
        eventId
      ]
    );

    res.status(200).json({
      message: 'Event updated successfully!',
      event: result.rows[0]
    });
  } catch (err) {
    console.error('❌ Update Event Error:', err.message);
    res.status(500).json({ message: 'Failed to update event.' });
  }
});

// 5. Delete Event (Admin Only)
router.delete('/:id', authenticateToken, isAdmin, async (req, res) => {
  const eventId = parseInt(req.params.id, 10);
  if (isNaN(eventId)) {
    return res.status(400).json({ message: 'Invalid Event ID format.' });
  }

  try {
    const result = await db.query('DELETE FROM events WHERE id = $1 RETURNING *', [eventId]);
    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    res.status(200).json({ message: 'Event deleted successfully.' });
  } catch (err) {
    console.error('❌ Delete Event Error:', err.message);
    res.status(500).json({ message: 'Failed to delete event.' });
  }
});

module.exports = router;
