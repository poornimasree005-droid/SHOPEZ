const Stock = require('../models/Stock');
const Portfolio = require('../models/Portfolio');
const Transaction = require('../models/Transaction');

// @desc    Get user portfolio
// @route   GET /api/trade/portfolio
// @access  Private
const getPortfolio = async (req, res) => {
  try {
    const portfolio = await Portfolio.findOne({ user: req.user._id }).populate({
      path: 'holdings.stock',
      select: 'name price change changePercent'
    });

    if (!portfolio) {
      return res.status(404).json({ success: false, message: 'Portfolio not found' });
    }

    res.status(200).json({ success: true, data: portfolio });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user transaction history
// @route   GET /api/trade/transactions
// @access  Private
const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user._id })
      .sort({ timestamp: -1 })
      .populate('stock', 'name');

    res.status(200).json({ success: true, count: transactions.length, data: transactions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Buy stock
// @route   POST /api/trade/buy
// @access  Private
const buyStock = async (req, res) => {
  try {
    const { stockId, quantity } = req.body;

    if (!stockId || !quantity || quantity <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid stock ID or quantity' });
    }

    const stock = await Stock.findById(stockId);
    if (!stock) {
      return res.status(404).json({ success: false, message: 'Stock not found' });
    }

    const portfolio = await Portfolio.findOne({ user: req.user._id });
    if (!portfolio) {
      return res.status(404).json({ success: false, message: 'Portfolio not found' });
    }

    const cost = parseFloat((stock.price * quantity).toFixed(2));
    if (portfolio.balance < cost) {
      return res.status(400).json({ success: false, message: 'Insufficient balance' });
    }

    // Deduct cost from portfolio balance
    portfolio.balance = parseFloat((portfolio.balance - cost).toFixed(2));

    // Update holdings
    const holdingIndex = portfolio.holdings.findIndex(
      (h) => h.stock.toString() === stockId
    );

    if (holdingIndex >= 0) {
      // Recalculate average buy price
      const existing = portfolio.holdings[holdingIndex];
      const newQty = existing.quantity + quantity;
      const newAvgPrice = parseFloat(
        (((existing.averageBuyPrice * existing.quantity) + cost) / newQty).toFixed(2)
      );

      portfolio.holdings[holdingIndex].quantity = newQty;
      portfolio.holdings[holdingIndex].averageBuyPrice = newAvgPrice;
    } else {
      // Add new holding
      portfolio.holdings.push({
        stock: stockId,
        symbol: stock.symbol,
        quantity,
        averageBuyPrice: stock.price
      });
    }

    portfolio.updatedAt = new Date();
    await portfolio.save();

    // Log transaction
    const transaction = await Transaction.create({
      user: req.user._id,
      stock: stockId,
      symbol: stock.symbol,
      type: 'BUY',
      quantity,
      price: stock.price,
      total: cost
    });

    res.status(200).json({
      success: true,
      message: `Successfully purchased ${quantity} shares of ${stock.symbol}`,
      data: {
        transaction,
        balance: portfolio.balance,
        holdings: portfolio.holdings
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Sell stock
// @route   POST /api/trade/sell
// @access  Private
const sellStock = async (req, res) => {
  try {
    const { stockId, quantity } = req.body;

    if (!stockId || !quantity || quantity <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid stock ID or quantity' });
    }

    const stock = await Stock.findById(stockId);
    if (!stock) {
      return res.status(404).json({ success: false, message: 'Stock not found' });
    }

    const portfolio = await Portfolio.findOne({ user: req.user._id });
    if (!portfolio) {
      return res.status(404).json({ success: false, message: 'Portfolio not found' });
    }

    // Find holding
    const holdingIndex = portfolio.holdings.findIndex(
      (h) => h.stock.toString() === stockId
    );

    if (holdingIndex === -1 || portfolio.holdings[holdingIndex].quantity < quantity) {
      return res.status(400).json({ success: false, message: 'Insufficient shares to sell' });
    }

    const earnings = parseFloat((stock.price * quantity).toFixed(2));
    const holding = portfolio.holdings[holdingIndex];

    // Add earnings to balance
    portfolio.balance = parseFloat((portfolio.balance + earnings).toFixed(2));

    // Deduct quantity from holdings
    if (holding.quantity === quantity) {
      portfolio.holdings.splice(holdingIndex, 1);
    } else {
      portfolio.holdings[holdingIndex].quantity -= quantity;
    }

    portfolio.updatedAt = new Date();
    await portfolio.save();

    // Log transaction
    const transaction = await Transaction.create({
      user: req.user._id,
      stock: stockId,
      symbol: stock.symbol,
      type: 'SELL',
      quantity,
      price: stock.price,
      total: earnings
    });

    res.status(200).json({
      success: true,
      message: `Successfully sold ${quantity} shares of ${stock.symbol}`,
      data: {
        transaction,
        balance: portfolio.balance,
        holdings: portfolio.holdings
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get all transactions (Admin only)
// @route   GET /api/trade/admin/transactions
// @access  Private/Admin
const getAllTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find()
      .sort({ timestamp: -1 })
      .populate('user', 'username email')
      .populate('stock', 'name');

    res.status(200).json({ success: true, count: transactions.length, data: transactions });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getPortfolio,
  getTransactions,
  buyStock,
  sellStock,
  getAllTransactions
};
