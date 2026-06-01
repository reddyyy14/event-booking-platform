const express = require('express');
const db = require('../db');
const { validateBooking } = require('../middleware/validate');
const { authenticateToken, isAdmin } = require('../middleware/auth');

const router = express.Router();

// 1. Create Booking (User Protected)
router.post('/', authenticateToken, validateBooking, async (req, res) => {
  const { event_id, tickets_count, ticket_type } = req.body;
  const count = parseInt(tickets_count, 10);
  const type = ticket_type || 'General';
  const userId = req.user.id;

  try {
    // A. Fetch Event details
    const eventRes = await db.query('SELECT * FROM events WHERE id = $1', [event_id]);
    if (eventRes.rowCount === 0) {
      return res.status(404).json({ message: 'Event not found.' });
    }

    const event = eventRes.rows[0];

    // B. Check ticket availability
    if (event.available_tickets < count) {
      return res.status(400).json({ 
        message: `Not enough tickets available. Only ${event.available_tickets} left.` 
      });
    }

    // C. Calculate price details
    const ticketPrice = parseFloat(event.price) * (type === 'VIP' ? 1.5 : 1.0);
    const totalPrice = ticketPrice * count;

    // D. Update Available Tickets Count
    await db.query(
      'UPDATE events SET available_tickets = available_tickets - $1 WHERE id = $2',
      [count, event_id]
    );

    // E. Insert Booking
    const bookingRes = await db.query(
      `INSERT INTO bookings (user_id, event_id, total_price, tickets_count, status) 
       VALUES ($1, $2, $3, $4, 'confirmed') RETURNING *`,
      [userId, event_id, totalPrice, count]
    );
    const booking = bookingRes.rows[0];

    // F. Generate and Insert Ticket Records
    const tickets = [];
    for (let i = 0; i < count; i++) {
      // Create a unique ticket number: TKT-[timestamp]-[random-suffix]
      const randSuffix = Math.floor(1000 + Math.random() * 9000);
      const ticketNumber = `TKT-${Date.now()}-${randSuffix}`;

      const tktRes = await db.query(
        `INSERT INTO tickets (booking_id, ticket_number, ticket_type, price) 
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [booking.id, ticketNumber, type, ticketPrice]
      );
      tickets.push(tktRes.rows[0]);
    }

    res.status(201).json({
      message: 'Tickets booked successfully!',
      booking: {
        ...booking,
        event_title: event.title,
        event_date: event.date,
        event_time: event.time,
        event_location: event.location,
        image_url: event.image_url
      },
      tickets
    });
  } catch (err) {
    console.error('❌ Book Ticket Error:', err.message);
    res.status(500).json({ message: 'Error processing your booking.' });
  }
});

// 2. Get User Bookings & Tickets (User Protected)
router.get('/user', authenticateToken, async (req, res) => {
  const userId = req.user.id;

  try {
    // Fetch bookings joined with event details
    const bookingsRes = await db.query(
      `SELECT b.*, e.title as event_title, e.date as event_date, e.time as event_time, 
              e.location as event_location, e.image_url, e.category as event_category
       FROM bookings b
       JOIN events e ON b.event_id = e.id
       WHERE b.user_id = $1
       ORDER BY b.booking_date DESC`,
      [userId]
    );

    const bookings = bookingsRes.rows;

    // For each booking, fetch its corresponding tickets
    const fullBookings = [];
    for (const booking of bookings) {
      const ticketsRes = await db.query(
        'SELECT * FROM tickets WHERE booking_id = $1',
        [booking.id]
      );
      fullBookings.push({
        ...booking,
        tickets: ticketsRes.rows
      });
    }

    res.status(200).json({ bookings: fullBookings });
  } catch (err) {
    console.error('❌ Get User Bookings Error:', err.message);
    res.status(500).json({ message: 'Error fetching your booking history.' });
  }
});

// 3. Cancel Booking (User Protected / Admin)
router.delete('/:id', authenticateToken, async (req, res) => {
  const bookingId = parseInt(req.params.id, 10);
  const userId = req.user.id;
  const userRole = req.user.role;

  if (isNaN(bookingId)) {
    return res.status(400).json({ message: 'Invalid Booking ID.' });
  }

  try {
    // A. Check if booking exists
    const bookingRes = await db.query('SELECT * FROM bookings WHERE id = $1', [bookingId]);
    if (bookingRes.rowCount === 0) {
      return res.status(404).json({ message: 'Booking not found.' });
    }

    const booking = bookingRes.rows[0];

    // B. Check if owner or admin
    if (booking.user_id !== userId && userRole !== 'admin') {
      return res.status(403).json({ message: 'Access denied. You do not own this booking.' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking is already cancelled.' });
    }

    // C. Revert Ticket Inventory in Events
    await db.query(
      'UPDATE events SET available_tickets = available_tickets + $1 WHERE id = $2',
      [booking.tickets_count, booking.event_id]
    );

    // D. Mark Booking as Cancelled
    const updatedBookingRes = await db.query(
      "UPDATE bookings SET status = 'cancelled' WHERE id = $1 RETURNING *",
      [bookingId]
    );

    res.status(200).json({ 
      message: 'Booking cancelled and inventory refunded successfully.',
      booking: updatedBookingRes.rows[0]
    });
  } catch (err) {
    console.error('❌ Cancel Booking Error:', err.message);
    res.status(500).json({ message: 'Failed to cancel booking.' });
  }
});

// 4. Admin Dashboard Metrics (Admin Protected)
router.get('/admin/stats', authenticateToken, isAdmin, async (req, res) => {
  try {
    // A. Fetch general totals
    const ticketsSoldRes = await db.query(
      "SELECT SUM(tickets_count) as total_sold FROM bookings WHERE status = 'confirmed'"
    );
    const revenueRes = await db.query(
      "SELECT SUM(total_price) as total_rev FROM bookings WHERE status = 'confirmed'"
    );
    const eventsCountRes = await db.query('SELECT COUNT(*) as events_count FROM events');
    const usersCountRes = await db.query("SELECT COUNT(*) as users_count FROM users WHERE role = 'user'");

    // B. Fetch bookings breakdown by event
    const eventSalesRes = await db.query(
      `SELECT e.id, e.title, e.price, e.total_tickets, e.available_tickets, e.category,
              COALESCE(SUM(b.tickets_count), 0) as tickets_sold,
              COALESCE(SUM(b.total_price), 0) as event_revenue
       FROM events e
       LEFT JOIN bookings b ON e.id = b.event_id AND b.status = 'confirmed'
       GROUP BY e.id, e.title, e.price, e.total_tickets, e.available_tickets, e.category
       ORDER BY event_revenue DESC`
    );

    // C. Fetch recent bookings list
    const recentBookingsRes = await db.query(
      `SELECT b.id, b.booking_date, b.total_price, b.tickets_count, b.status,
              u.name as user_name, u.email as user_email,
              e.title as event_title
       FROM bookings b
       JOIN users u ON b.user_id = u.id
       JOIN events e ON b.event_id = e.id
       ORDER BY b.booking_date DESC
       LIMIT 10`
    );

    const stats = {
      totalTicketsSold: parseInt(ticketsSoldRes.rows[0].total_sold, 10) || 0,
      totalRevenue: parseFloat(revenueRes.rows[0].total_rev) || 0.0,
      totalEvents: parseInt(eventsCountRes.rows[0].events_count, 10) || 0,
      totalUsers: parseInt(usersCountRes.rows[0].users_count, 10) || 0,
      eventSales: eventSalesRes.rows,
      recentBookings: recentBookingsRes.rows
    };

    res.status(200).json({ stats });
  } catch (err) {
    console.error('❌ Fetch Stats Error:', err.message);
    res.status(500).json({ message: 'Error compiling administration statistics.' });
  }
});

module.exports = router;
