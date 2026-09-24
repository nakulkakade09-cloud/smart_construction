const dns = require('dns');
// Ensure SRV records resolve reliably on Windows
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) { }

const mongoose = require('mongoose');
const { seedDefaultData } = require('../utils/seeder');

let mongodInstance = null;

const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  // 1. Try configured URI (e.g. MongoDB Atlas) if provided
  if (uri && !uri.includes('localhost:27017')) {
    try {
      const sanitizedUri = uri.replace(/:[^:]*@/, ':****@');
      console.log(`📡 Connecting to MongoDB Atlas: ${sanitizedUri}...`);
      const conn = await mongoose.connect(uri, { serverSelectionTimeoutMS: 6000 });
      console.log(`✅ MongoDB Atlas connected successfully: ${conn.connection.host}`);
      await seedDefaultData();
      return conn;
    } catch (err) {
      console.warn(`⚠️ Could not connect to Atlas (${err.message}). Checking alternatives...`);
    }
  }

  // 2. Try local MongoDB daemon
  try {
    const localUri = (uri && uri.includes('localhost:27017')) ? uri : 'mongodb://localhost:27017/smart_construction';
    const conn = await mongoose.connect(localUri, { serverSelectionTimeoutMS: 2000 });
    console.log(`✅ Local MongoDB connected successfully: ${conn.connection.host}`);
    await seedDefaultData();
    return conn;
  } catch (err) {
    console.log('ℹ️ Local MongoDB service not active on port 27017.');
  }

  // 3. Development / Testing In-Memory Fallback
  try {
    console.log('🔄 Starting development in-memory MongoDB instance...');
    const { MongoMemoryServer } = require('mongodb-memory-server');
    mongodInstance = await MongoMemoryServer.create({ binary: { version: '6.0.16' } });
    const inMemUri = mongodInstance.getUri();
    const conn = await mongoose.connect(inMemUri);
    console.log(`✅ In-Memory MongoDB connected: ${inMemUri}`);
    await seedDefaultData();
    return conn;
  } catch (err) {
    console.error(`❌ All MongoDB connection strategies failed: ${err.message}`);
    console.error('\n💡 To resolve database connection:');
    console.error('   1. For Cloud MongoDB: Set MONGO_URI=mongodb+srv://<user>:<password>@cluster0... in backend/.env');
    console.error('   2. For Local MongoDB: Ensure MongoDB service is running (net start MongoDB)');
    throw err;
  }
};

module.exports = connectDB;
