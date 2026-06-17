const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const Stock = require('./models/Stock');
const User = require('./models/User');
const Portfolio = require('./models/Portfolio');

// Load env vars
dotenv.config();

const stocksToSeed = [
  { symbol: 'AAPL', name: 'Apple Inc.', price: 175.50 },
  { symbol: 'MSFT', name: 'Microsoft Corporation', price: 372.10 },
  { symbol: 'GOOGL', name: 'Alphabet Inc.', price: 142.50 },
  { symbol: 'AMZN', name: 'Amazon.com Inc.', price: 147.20 },
  { symbol: 'TSLA', name: 'Tesla Inc.', price: 235.40 },
  { symbol: 'NVDA', name: 'NVIDIA Corporation', price: 485.60 },
  { symbol: 'META', name: 'Meta Platforms Inc.', price: 325.80 },
  { symbol: 'NFLX', name: 'Netflix Inc.', price: 465.10 },
  { symbol: 'AMD', name: 'Advanced Micro Devices', price: 118.90 },
  { symbol: 'COIN', name: 'Coinbase Global Inc.', price: 152.30 }
];

const seedData = async () => {
  try {
    // Connect to database
    await connectDB();

    // Clear existing collections
    await Stock.deleteMany();
    await User.deleteMany();
    await Portfolio.deleteMany();
    console.log('Existing data cleared.');

    // Seed default users
    console.log('Seeding default users...');
    
    // Admin user
    const adminUser = await User.create({
      username: 'admin',
      email: 'admin@shopez.com',
      password: 'password123',
      role: 'ADMIN'
    });
    
    await Portfolio.create({
      user: adminUser._id,
      balance: 10000,
      holdings: []
    });

    // Trader user
    const traderUser = await User.create({
      username: 'trader',
      email: 'trader@shopez.com',
      password: 'password123',
      role: 'USER'
    });
    
    await Portfolio.create({
      user: traderUser._id,
      balance: 10000,
      holdings: []
    });

    console.log('Users and portfolios seeded.');

    // Seed stocks
    console.log('Seeding stocks...');
    for (const item of stocksToSeed) {
      const history = [];
      const now = new Date();
      let lastPrice = item.price;
      
      // Generate 15 price points in the past
      for (let i = 15; i >= 0; i--) {
        const time = new Date(now.getTime() - i * 60 * 60 * 1000); // 1-hour intervals
        const fluctuation = (Math.random() * 4 - 2) / 100; // -2% to +2%
        lastPrice = parseFloat((lastPrice * (1 + fluctuation)).toFixed(2));
        history.push({ date: time, price: lastPrice });
      }

      const open = history[0].price;
      const prices = history.map(h => h.price);
      const high = Math.max(...prices, item.price);
      const low = Math.min(...prices, item.price);

      await Stock.create({
        symbol: item.symbol,
        name: item.name,
        price: item.price,
        open,
        high,
        low,
        change: parseFloat((item.price - open).toFixed(2)),
        changePercent: parseFloat((((item.price - open) / open) * 100).toFixed(2)),
        volume: Math.floor(Math.random() * 5000000) + 1000000,
        history,
        updatedAt: now
      });
    }

    console.log('Stocks seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error(`Seeding error: ${error.message}`);
    process.exit(1);
  }
};

seedData();
