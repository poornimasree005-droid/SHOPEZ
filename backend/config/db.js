const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/shopez-stock-trading', {
      serverSelectionTimeoutMS: 2000
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    global.useMockDb = false;
  } catch (error) {
    console.log(`MongoDB Connection Failed: ${error.message}`);
    console.log('Falling back to local file-based database...');
    global.useMockDb = true;
  }
};

module.exports = connectDB;
