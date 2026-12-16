const mongoose = require('mongoose');

/**
 * Connect to MongoDB using Mongoose
 * Uses MONGODB_URI from environment variables
 */
async function connectDB() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    console.error('❌ MONGODB_URI is not defined in environment variables.');
    return false;
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`✅ Connected to MongoDB: ${conn.connection.host} (${conn.connection.name})`);
    return true;
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    return false;
  }
}

module.exports = {
  connectDB
};
