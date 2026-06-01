// Request Body Validation Helpers

function validateRegister(req, res, next) {
  const { name, email, password } = req.body;

  if (!name || name.trim().length < 2) {
    return res.status(400).json({ message: 'Name must be at least 2 characters long.' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    return res.status(400).json({ message: 'Please provide a valid email address.' });
  }

  if (!password || password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
  }

  next();
}

function validateLogin(req, res, next) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  next();
}

function validateEvent(req, res, next) {
  const { title, description, date, time, location, price, total_tickets, category } = req.body;

  if (!title || title.trim().length < 3) {
    return res.status(400).json({ message: 'Title must be at least 3 characters long.' });
  }

  if (!description || description.trim().length < 10) {
    return res.status(400).json({ message: 'Description must be at least 10 characters long.' });
  }

  if (!date || isNaN(Date.parse(date))) {
    return res.status(400).json({ message: 'Please provide a valid event date.' });
  }

  if (!time || time.trim().length === 0) {
    return res.status(400).json({ message: 'Time is required.' });
  }

  if (!location || location.trim().length < 3) {
    return res.status(400).json({ message: 'Location must be at least 3 characters long.' });
  }

  const priceNum = parseFloat(price);
  if (isNaN(priceNum) || priceNum < 0) {
    return res.status(400).json({ message: 'Price must be a valid positive number.' });
  }

  const ticketsNum = parseInt(total_tickets, 10);
  if (isNaN(ticketsNum) || ticketsNum <= 0) {
    return res.status(400).json({ message: 'Total tickets must be an integer greater than 0.' });
  }

  if (!category || category.trim().length === 0) {
    return res.status(400).json({ message: 'Category is required.' });
  }

  next();
}

function validateBooking(req, res, next) {
  const { event_id, tickets_count } = req.body;

  const eventIdNum = parseInt(event_id, 10);
  if (isNaN(eventIdNum)) {
    return res.status(400).json({ message: 'Invalid Event ID.' });
  }

  const countNum = parseInt(tickets_count, 10);
  if (isNaN(countNum) || countNum < 1 || countNum > 10) {
    return res.status(400).json({ message: 'Tickets count must be between 1 and 10.' });
  }

  next();
}

module.exports = {
  validateRegister,
  validateLogin,
  validateEvent,
  validateBooking
};
