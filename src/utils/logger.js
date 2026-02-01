const morgan = require('morgan');
const fs = require('fs');
const path = require('path');

/**
 * Custom logging format for development
 */
const devFormat = ':method :url :status :response-time ms - :res[content-length]';

/**
 * Custom logging format for production
 */
const prodFormat = '[:date[iso]] :method :url :status :response-time ms';

/**
 * Setup logger middleware
 */
const setupLogger = (app) => {
  if (process.env.NODE_ENV === 'development') {
    app.use(morgan(devFormat));
  } else {
    // Create logs directory if it doesn't exist
    const logsDir = path.join(__dirname, '../../logs');
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir);
    }

    // Create write stream for access logs
    const accessLogStream = fs.createWriteStream(
      path.join(logsDir, 'access.log'),
      { flags: 'a' }
    );

    app.use(morgan(prodFormat, { stream: accessLogStream }));
  }
};

/**
 * Custom logger for application logs
 */
class Logger {
  static log(message, level = 'info', data = null) {
    const timestamp = new Date().toISOString();
    const logEntry = { timestamp, level, message, data };

    if (process.env.NODE_ENV !== 'test') {
      console.log(JSON.stringify(logEntry));
    }

    // You can also write to file or send to log service here
  }

  static info(message, data = null) {
    this.log(message, 'info', data);
  }

  static error(message, error = null) {
    this.log(message, 'error', error);
  }

  static warn(message, data = null) {
    this.log(message, 'warn', data);
  }
}

module.exports = { setupLogger, Logger };