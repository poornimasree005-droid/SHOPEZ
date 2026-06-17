const mongoose = require('mongoose');

const StockHistorySchema = new mongoose.Schema({
  date: {
    type: Date,
    default: Date.now
  },
  price: {
    type: Number,
    required: true
  }
}, { _id: false });

const StockSchema = new mongoose.Schema({
  symbol: {
    type: String,
    required: [true, 'Please add a stock symbol'],
    unique: true,
    uppercase: true,
    trim: true,
    index: true
  },
  name: {
    type: String,
    required: [true, 'Please add a company name'],
    trim: true
  },
  price: {
    type: Number,
    required: [true, 'Please add a current price']
  },
  change: {
    type: Number,
    default: 0
  },
  changePercent: {
    type: Number,
    default: 0
  },
  high: {
    type: Number,
    required: true
  },
  low: {
    type: Number,
    required: true
  },
  open: {
    type: Number,
    required: true
  },
  volume: {
    type: Number,
    default: 0
  },
  history: [StockHistorySchema],
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

const MongooseStock = mongoose.model('Stock', StockSchema);

module.exports = new Proxy(MongooseStock, {
  get(target, prop) {
    if (global.useMockDb) {
      return require('../config/mockModels').Stock[prop];
    }
    return target[prop];
  },
  construct(target, args) {
    if (global.useMockDb) {
      return new (require('../config/mockModels').Stock)(...args);
    }
    return new target(...args);
  }
});
