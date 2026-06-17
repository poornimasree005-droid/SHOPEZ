const express = require('express');
const router = express.Router();
const {
  getStocks,
  getStockBySymbol,
  createStock,
  updateStock,
  deleteStock,
  simulateMarketPriceChange
} = require('../controllers/stockController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/', getStocks);
router.post('/simulate-fluctuations', simulateMarketPriceChange);
router.get('/:symbol', getStockBySymbol);
router.post('/', protect, admin, createStock);
router.put('/:id', protect, admin, updateStock);
router.delete('/:id', protect, admin, deleteStock);

module.exports = router;
