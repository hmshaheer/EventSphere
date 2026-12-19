const mongoose = require('mongoose');

let connecting = null;
let lastError = null;

// Connects once and reuses the connection. Safe to call many times (needed on Vercel serverless,
// where a failed first attempt must be retried on the next request).
const connectDB = async () => {
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (connecting) return connecting;

  const uri = process.env.MONGO_URI;
  if (!uri) {
    lastError = 'MONGO_URI is not set';
    console.error('[MongoDB Error] MONGO_URI is not set. Add your Atlas URL to the environment.');
    if (!process.env.VERCEL) process.exit(1);
    return null;
  }

  connecting = mongoose
    .connect(uri, { serverSelectionTimeoutMS: 8000 })
    .then((conn) => {
      lastError = null;
      console.log(`[MongoDB] Connected: ${conn.connection.host} / db: ${conn.connection.name}`);
      return conn.connection;
    })
    .catch((error) => {
      lastError = error.message;
      console.error(`[MongoDB Error] ${error.message}`);
      if (!process.env.VERCEL) process.exit(1);
      return null;
    })
    .finally(() => {
      connecting = null;
    });

  return connecting;
};

// Express middleware: make sure MongoDB is connected before an API route runs.
const ensureDB = async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) await connectDB();
  } catch (e) {
    /* the route below reports the problem */
  }
  next();
};

const getLastDbError = () => lastError;

module.exports = connectDB;
module.exports.ensureDB = ensureDB;
module.exports.getLastDbError = getLastDbError;
