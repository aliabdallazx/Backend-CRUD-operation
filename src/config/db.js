const mongoose = require('mongoose');

/**
 * Connect to MongoDB Atlas
 * @returns {Promise} Mongoose connection
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
    });

    console.log(`✅ MongoDB Atlas Connected: ${conn.connection.host}`);
    console.log(`📊 Database: ${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.error(`🔗 Connection URI: ${process.env.MONGO_URI?.substring(0, 50)}...`);
    console.error('💡 Tip: Check if your MongoDB Atlas IP whitelist includes your current IP');
    process.exit(1);
  }
};

/**
 * Disconnect from MongoDB
 * @returns {Promise}
 */
const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    console.log('✅ MongoDB Disconnected');
  } catch (error) {
    console.error(`❌ Database disconnection error: ${error.message}`);
  }
};

module.exports = { connectDB, disconnectDB };