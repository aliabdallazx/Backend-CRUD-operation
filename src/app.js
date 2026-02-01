const express = require('express');
const morgan = require('morgan');
const securityMiddleware = require('./middlewares/security');
const routes = require('./routes');
const { errorHandler, notFoundHandler } = require('./middlewares/errorHandler');

/**
 * Initialize Express application
 */
const createApp = () => {
  const app = express();

  // Request logging
  if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
  }

  // Security middleware
  securityMiddleware(app);

  // API routes
  app.use('/api', routes);

  // Serve frontend in production
  if (process.env.NODE_ENV === 'production') {
    const path = require('path');
    app.use(express.static(path.join(__dirname, '../../frontend')));
    
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, '../../frontend', 'index.html'));
    });
  }

  // Handle 404 routes
  app.use(notFoundHandler);

  // Global error handler
  app.use(errorHandler);

  return app;
};

module.exports = createApp;