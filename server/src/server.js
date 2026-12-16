const dotenv = require('dotenv');
dotenv.config();

const mongoose = require('mongoose');
const app = require('./app');
const { connectDB } = require('./config/db');

const PORT = parseInt(process.env.PORT || '5000', 10);

async function startServer() {
  console.log('--------------------------------------------------');
  console.log('🚀 Starting HackMate Backend Server...');
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);

  // Connect to MongoDB
  const dbConnected = await connectDB();
  if (!dbConnected) {
    console.warn('⚠️ Warning: MongoDB connection failed. Verify MongoDB service is running and MONGODB_URI is valid.');
  }

  const server = app.listen(PORT, () => {
    console.log(`✅ HackMate Server is listening on http://localhost:${PORT}`);
    console.log(`📡 API Base URL: http://localhost:${PORT}/api`);
    console.log(`🩺 Health Check: http://localhost:${PORT}/api/health`);
    console.log('--------------------------------------------------');
  });

  // Handle process termination
  const shutdown = async (signal) => {
    console.log(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await mongoose.connection.close();
      console.log('HTTP server and MongoDB connection closed.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();
