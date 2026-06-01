const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./db');

const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');
const bookingRoutes = require('./routes/bookings');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable Middlewares
app.use(cors({ origin: '*' })); // Allow requests from all origins (Vercel, Localhost, etc.)
app.use(express.json());

// Bind API Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);

// Root Hello Route
app.get('/', (req, res) => {
  res.status(200).json({ 
    message: 'Event Ticket Booking Platform API',
    status: 'online',
    dbType: db.getDbType()
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('❌ Server Error:', err.message);
  res.status(500).json({ message: 'Something went wrong! Please try again.' });
});

// Seed sample events if db is empty
async function seedDefaultEvents() {
  try {
    const checkEvents = await db.query('SELECT COUNT(*) as count FROM events');
    const count = parseInt(checkEvents.rows[0].count, 10);
    
    if (count === 0) {
      console.log('🌱 Seeding initial mock events...');
      const sampleEvents = [
        {
          title: 'Neon Horizon Music Festival',
          description: 'Experience an unforgettable night of synthwave, retro-electro, and holographic visuals under the stars. Featuring top-tier international DJs, food trucks, and light art installations.',
          date: '2026-07-15',
          time: '18:00 - 23:30',
          location: 'Cyber Arena Dome, Los Angeles',
          price: 79.99,
          total_tickets: 500,
          category: 'Music',
          image_url: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80'
        },
        {
          title: 'Global Developer & AI Summit 2026',
          description: 'Join thousands of innovators, engineering leaders, and AI researchers to explore the next generation of code automation, LLM scaling, and neural architectures. Includes workshops, tech panels, and recruiter booths.',
          date: '2026-08-22',
          time: '09:00 - 17:00',
          location: 'Convention Center, San Francisco',
          price: 199.50,
          total_tickets: 300,
          category: 'Tech',
          image_url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80'
        },
        {
          title: 'Abstract Expressions: Modern Art Gala',
          description: 'A curated gallery night highlighting revolutionary contemporary painters, avant-garde sculptors, and interactive digital art pieces. Cocktail and wine pairings included with VIP tickets.',
          date: '2026-09-05',
          time: '19:00 - 22:00',
          location: 'Metropolitan Art Hall, New York',
          price: 45.00,
          total_tickets: 150,
          category: 'Arts',
          image_url: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=800&q=80'
        },
        {
          title: 'Grand Championship Bowl Finals',
          description: 'The ultimate athletic clash of the season! Witness the top two professional franchises battle for glory, fame, and the silver cup. High-energy halftime show and tailgating party included.',
          date: '2026-06-28',
          time: '15:30 - 19:30',
          location: 'Superbowl Stadium, Chicago',
          price: 120.00,
          total_tickets: 1000,
          category: 'Sports',
          image_url: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=800&q=80'
        }
      ];

      for (const event of sampleEvents) {
        await db.query(
          `INSERT INTO events 
           (title, description, date, time, location, price, total_tickets, available_tickets, image_url, category) 
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
          [
            event.title,
            event.description,
            event.date,
            event.time,
            event.location,
            event.price,
            event.total_tickets,
            event.total_tickets, // available
            event.image_url,
            event.category
          ]
        );
      }
      console.log('🌱 Successfully seeded 4 default events!');
    }
  } catch (err) {
    console.error('❌ Seeding Error:', err.message);
  }
}

// Start Server
async function startServer() {
  try {
    // 1. Initialize DB
    await db.initDatabase();
    
    // 2. Seed DB if empty
    await seedDefaultEvents();

    // 3. Bind port
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`🔗 Local endpoint: http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to start application:', err.message);
    process.exit(1);
  }
}

startServer();
