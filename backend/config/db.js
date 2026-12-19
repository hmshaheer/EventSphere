const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error('[MongoDB Error] MONGO_URI is not set. Add your Atlas URL to backend/.env');
    if (!process.env.VERCEL) process.exit(1);
    return;
  }
  try {
    const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    console.log(`[MongoDB] Connected: ${conn.connection.host} / db: ${conn.connection.name}`);
  } catch (error) {
    console.error(`[MongoDB Error] ${error.message}`);
    if (!process.env.VERCEL) process.exit(1);
  }
};

module.exports = connectDB;
