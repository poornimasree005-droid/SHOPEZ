const mongoose = require('mongoose');

const HoldingSchema = new mongoose.Schema({
  stock: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Stock',
    required: true
  },
  symbol: {
    type: String,
    required: true,
    uppercase: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 0
  },
  averageBuyPrice: {
    type: Number,
    required: true
  }
}, { _id: false });

const PortfolioSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true
  },
  balance: {
    type: Number,
    required: true,
    default: 10000 // default starting virtual balance: $10,000
  },
  holdings: [HoldingSchema],
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

const MongoosePortfolio = mongoose.model('Portfolio', PortfolioSchema);

module.exports = new Proxy(MongoosePortfolio, {
  get(target, prop) {
    if (global.useMockDb) {
      return require('../config/mockModels').Portfolio[prop];
    }
    return target[prop];
  },
  construct(target, args) {
    if (global.useMockDb) {
      return new (require('../config/mockModels').Portfolio)(...args);
    }
    return new target(...args);
  }
});
