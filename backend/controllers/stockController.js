const Stock = require('../models/Stock');

// @desc    Get all stocks
// @route   GET /api/stocks
// @access  Public
const getStocks = async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};

    if (search) {
      query = {
        $or: [
          { symbol: { $regex: search, $options: 'i' } },
          { name: { $regex: search, $options: 'i' } }
        ]
      };
    }

    const stocks = await Stock.find(query);
    res.status(200).json({ success: true, count: stocks.length, data: stocks });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get single stock by symbol
// @route   GET /api/stocks/:symbol
// @access  Public
const getStockBySymbol = async (req, res) => {
  try {
    const stock = await Stock.findOne({ symbol: req.params.symbol.toUpperCase() });

    if (!stock) {
      return res.status(404).json({ success: false, message: 'Stock not found' });
    }

    res.status(200).json({ success: true, data: stock });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Create a new stock listing
// @route   POST /api/stocks
// @access  Private/Admin
const createStock = async (req, res) => {
  try {
    const { symbol, name, price } = req.body;

    if (!symbol || !name || price === undefined) {
      return res.status(400).json({ success: false, message: 'Please add all required fields' });
    }

    const stockExists = await Stock.findOne({ symbol: symbol.toUpperCase() });
    if (stockExists) {
      return res.status(400).json({ success: false, message: 'Stock symbol already exists' });
    }

    const newStock = await Stock.create({
      symbol: symbol.toUpperCase(),
      name,
      price,
      high: price,
      low: price,
      open: price,
      history: [{ date: new Date(), price }]
    });

    res.status(201).json({ success: true, data: newStock });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update stock details
// @route   PUT /api/stocks/:id
// @access  Private/Admin
const updateStock = async (req, res) => {
  try {
    const stock = await Stock.findById(req.params.id);

    if (!stock) {
      return res.status(404).json({ success: false, message: 'Stock not found' });
    }

    const updatedStock = await Stock.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({ success: true, data: updatedStock });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Delete a stock listing
// @route   DELETE /api/stocks/:id
// @access  Private/Admin
const deleteStock = async (req, res) => {
  try {
    const stock = await Stock.findById(req.params.id);

    if (!stock) {
      return res.status(404).json({ success: false, message: 'Stock not found' });
    }

    await stock.deleteOne();
    res.status(200).json({ success: true, message: 'Stock removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Simulate market price change
// @route   POST /api/stocks/simulate-fluctuations
// @access  Public
const simulateMarketPriceChange = async (req, res) => {
  try {
    const stocks = await Stock.find();
    
    for (let stock of stocks) {
      // Generate a random fluctuation between -3% and +3.5%
      const changePct = (Math.random() * 6.5 - 3) / 100;
      const oldPrice = stock.price;
      const newPrice = Math.max(0.01, parseFloat((oldPrice * (1 + changePct)).toFixed(2)));
      
      stock.price = newPrice;
      stock.change = parseFloat((newPrice - stock.open).toFixed(2));
      stock.changePercent = parseFloat(((stock.change / stock.open) * 100).toFixed(2));
      
      if (newPrice > stock.high) stock.high = newPrice;
      if (newPrice < stock.low) stock.low = newPrice;
      
      // Keep price history to maximum 20 points
      stock.history.push({ date: new Date(), price: newPrice });
      if (stock.history.length > 20) {
        stock.history.shift();
      }
      
      stock.updatedAt = new Date();
      await stock.save();
    }
    
    res.status(200).json({ success: true, message: 'Simulated stock price fluctuations' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getStocks,
  getStockBySymbol,
  createStock,
  updateStock,
  deleteStock,
  simulateMarketPriceChange
};
