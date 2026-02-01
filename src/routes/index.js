const express = require('express');
const router = express.Router();
const itemRoutes = require('./itemRoutes');

/**
 * Health check endpoint
 */
router.get('/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: 'MongoDB Atlas',
  });
});

/**
 * API Documentation endpoint
 */
router.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Full-Stack CRUD API with MongoDB Atlas',
    endpoints: {
      health: 'GET /api/health',
      items: {
        getAll: 'GET /api/items',
        getSingle: 'GET /api/items/:id',
        create: 'POST /api/items',
        update: 'PUT /api/items/:id',
        delete: 'DELETE /api/items/:id',
        toggle: 'PATCH /api/items/:id/toggle',
      },
    },
    version: '1.0.0',
    database: 'MongoDB Atlas',
  });
});

// Mount item routes
router.use('/items', itemRoutes);

module.exports = router;