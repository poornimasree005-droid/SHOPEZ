const mongoose = require('mongoose');

const TransactionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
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
  type: {
    type: String,
    enum: ['BUY', 'SELL'],
    required: true
  },
  quantity: {
    type: Number,
    required: [true, 'Please add a quantity'],
    min: [1, 'Quantity must be at least 1']
  },
  price: {
    type: Number,
    required: true
  },
  total: {
    type: Number,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

const MongooseTransaction = mongoose.model('Transaction', TransactionSchema);

module.exports = new Proxy(MongooseTransaction, {
  get(target, prop) {
    if (global.useMockDb) {
      return require('../config/mockModels').Transaction[prop];
    }
    return target[prop];
  },
  construct(target, args) {
    if (global.useMockDb) {
      return new (require('../config/mockModels').Transaction)(...args);
    }
    return new target(...args);
  }
});
