const express = require('express');
const router = express.Router();
const {
  getPortfolio,
  getTransactions,
  buyStock,
  sellStock,
  getAllTransactions
} = require('../controllers/tradeController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/portfolio', protect, getPortfolio);
router.get('/transactions', protect, getTransactions);
router.post('/buy', protect, buyStock);
router.post('/sell', protect, sellStock);
router.get('/admin/transactions', protect, admin, getAllTransactions);

module.exports = router;
