const express = require('express');
require('dotenv').config();
const { sequelize } = require('./models');
const brandRoutes = require('./routes/brandRoutes');
const carRoutes = require('./routes/carRoutes');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files
app.use(express.static('public'));

// API Routes
app.use('/api/brands', brandRoutes);
app.use('/api/cars', carRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ message: 'Car API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} in your browser`);
});

module.exports = app;
