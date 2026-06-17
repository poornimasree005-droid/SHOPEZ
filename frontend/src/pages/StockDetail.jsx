import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { ArrowLeft, TrendingUp, TrendingDown, Landmark, Wallet, Briefcase, Plus, Minus } from 'lucide-react';

// Chart.js imports
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend
);

const StockDetail = () => {
  const { symbol } = useParams();
  const [stock, setStock] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [tradeError, setTradeError] = useState('');
  const [tradeSuccess, setTradeSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  
  const { API_BASE, portfolio, loadPortfolio } = useAuth();

  // Find if user owns this stock
  const currentHolding = portfolio.holdings.find(
    (h) => h.symbol === symbol.toUpperCase()
  );

  const ownedQty = currentHolding ? currentHolding.quantity : 0;
  const avgBuyPrice = currentHolding ? currentHolding.averageBuyPrice : 0;

  const fetchStockDetail = async () => {
    try {
      const res = await axios.get(`${API_BASE}/stocks/${symbol}`);
      if (res.data.success) {
        setStock(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching stock detail:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStockDetail();
    // Poll updates every 6 seconds
    const interval = setInterval(() => {
      fetchStockDetail();
    }, 6000);
    return () => clearInterval(interval);
  }, [symbol]);

  const handleBuy = async () => {
    if (quantity <= 0) return;
    setTradeError('');
    setTradeSuccess('');
    
    try {
      const res = await axios.post(`${API_BASE}/trade/buy`, {
        stockId: stock._id,
        quantity: Number(quantity)
      });
      
      if (res.data.success) {
        setTradeSuccess(res.data.message);
        loadPortfolio();
      }
    } catch (err) {
      setTradeError(err.response?.data?.message || 'Transaction failed');
    }
  };

  const handleSell = async () => {
    if (quantity <= 0) return;
    setTradeError('');
    setTradeSuccess('');

    try {
      const res = await axios.post(`${API_BASE}/trade/sell`, {
        stockId: stock._id,
        quantity: Number(quantity)
      });

      if (res.data.success) {
        setTradeSuccess(res.data.message);
        loadPortfolio();
      }
    } catch (err) {
      setTradeError(err.response?.data?.message || 'Transaction failed');
    }
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        Analyzing stock details...
      </div>
    );
  }

  if (!stock) {
    return (
      <div className="main-content" style={{ textAlign: 'center', padding: '4rem' }}>
        <h2>Ticker symbol not found</h2>
        <Link to="/dashboard" className="btn btn-secondary" style={{ marginTop: '1rem' }}>
          Back to Market
        </Link>
      </div>
    );
  }

  const isUp = stock.changePercent >= 0;
  const totalPrice = stock.price * quantity;

  // Chart configuration
  const chartData = {
    labels: stock.history.map(h => {
      const date = new Date(h.date);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }),
    datasets: [
      {
        fill: true,
        label: `${stock.symbol} Price ($)`,
        data: stock.history.map(h => h.price),
        borderColor: isUp ? '#10b981' : '#ef4444',
        backgroundColor: (context) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 300);
          gradient.addColorStop(0, isUp ? 'rgba(16, 185, 129, 0.25)' : 'rgba(239, 68, 68, 0.25)');
          gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
          return gradient;
        },
        borderWidth: 2,
        pointRadius: 2,
        pointHoverRadius: 6,
        tension: 0.2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: '#1a2030',
        titleColor: '#f8fafc',
        bodyColor: '#cbd5e1',
        borderColor: 'rgba(255, 255, 255, 0.08)',
        borderWidth: 1,
      }
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: '#64748b',
          maxTicksLimit: 8,
        }
      },
      y: {
        grid: {
          color: 'rgba(255, 255, 255, 0.03)',
        },
        ticks: {
          color: '#64748b',
        }
      }
    }
  };

  return (
    <div className="main-content">
      {/* Back to Market */}
      <Link to="/dashboard" style={styles.backLink}>
        <ArrowLeft size={18} />
        <span>Back to Market Dashboard</span>
      </Link>

      {/* Stock Header */}
      <div style={styles.headerRow}>
        <div>
          <div style={styles.companyMeta}>
            <h1 style={styles.symbolText}>{stock.symbol}</h1>
            <span className="badge badge-user" style={{ height: 'fit-content' }}>Equity</span>
          </div>
          <p style={styles.nameText}>{stock.name}</p>
        </div>
        <div style={styles.priceMeta}>
          <div style={styles.priceText}>${stock.price.toFixed(2)}</div>
          <div style={styles.changeText} className={isUp ? 'up-trend' : 'down-trend'}>
            {isUp ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
            <span>{isUp ? `+$${stock.change.toFixed(2)}` : `-$${Math.abs(stock.change).toFixed(2)}`} ({isUp ? '+' : ''}{stock.changePercent.toFixed(2)}%)</span>
          </div>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="dashboard-grid">
        {/* Left Side: Chart and Historical Data */}
        <div style={styles.leftColumn}>
          {/* Line Chart Panel */}
          <div className="glass-panel" style={styles.chartPanel}>
            <div style={styles.chartHeader}>
              <h3 style={styles.panelTitle}>Price Trend (Last 24 Hours)</h3>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Updates live</span>
            </div>
            <div style={styles.chartWrapper}>
              <Line data={chartData} options={chartOptions} />
            </div>
          </div>

          {/* Daily Stats Grid */}
          <div className="glass-panel" style={styles.statsPanel}>
            <h3 style={styles.panelTitle}>Key Indicators</h3>
            <div style={styles.statsGrid}>
              <div style={styles.statItem}>
                <span style={styles.statItemLabel}>Open Price</span>
                <span style={styles.statItemVal}>${stock.open.toFixed(2)}</span>
              </div>
              <div style={styles.statItem}>
                <span style={styles.statItemLabel}>Daily High</span>
                <span style={{ ...styles.statItemVal, color: '#10b981' }}>${stock.high.toFixed(2)}</span>
              </div>
              <div style={styles.statItem}>
                <span style={styles.statItemLabel}>Daily Low</span>
                <span style={{ ...styles.statItemVal, color: '#ef4444' }}>${stock.low.toFixed(2)}</span>
              </div>
              <div style={styles.statItem}>
                <span style={styles.statItemLabel}>Volume</span>
                <span style={styles.statItemVal}>{stock.volume.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Trade Execution panel */}
        <div style={styles.rightColumn}>
          {/* User Holdings Summary */}
          <div className="glass-panel" style={styles.holdingsPanel}>
            <h3 style={styles.panelTitle}>Your Position</h3>
            <div style={styles.holdingsGrid}>
              <div style={styles.holdingsItem}>
                <Briefcase size={16} color="#6366f1" />
                <div style={styles.holdingsText}>
                  <span style={styles.holdingsLabel}>Shares Owned</span>
                  <span style={styles.holdingsVal}>{ownedQty} Shares</span>
                </div>
              </div>
              <div style={styles.holdingsItem}>
                <Landmark size={16} color="#6366f1" />
                <div style={styles.holdingsText}>
                  <span style={styles.holdingsLabel}>Average Buy Price</span>
                  <span style={styles.holdingsVal}>${avgBuyPrice.toFixed(2)}</span>
                </div>
              </div>
              <div style={styles.holdingsItem}>
                <Wallet size={16} color="#10b981" />
                <div style={styles.holdingsText}>
                  <span style={styles.holdingsLabel}>Account Balance</span>
                  <span style={{ ...styles.holdingsVal, color: '#10b981' }}>${portfolio.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Trade Execution Form */}
          <div className="glass-panel" style={styles.tradePanel}>
            <h3 style={styles.panelTitle}>Simulate Order</h3>
            
            {tradeError && (
              <div className="alert-box alert-error">
                <span>{tradeError}</span>
              </div>
            )}
            
            {tradeSuccess && (
              <div className="alert-box alert-success">
                <span>{tradeSuccess}</span>
              </div>
            )}

            <div style={styles.tradeForm}>
              {/* Quantity selector */}
              <div className="form-group">
                <label className="form-label">Quantity</label>
                <div style={styles.qtyContainer}>
                  <button 
                    onClick={() => setQuantity(prev => Math.max(1, prev - 1))} 
                    style={styles.qtyBtn}
                    className="btn btn-secondary"
                  >
                    <Minus size={14} />
                  </button>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                    style={styles.qtyInput}
                  />
                  <button 
                    onClick={() => setQuantity(prev => prev + 1)} 
                    style={styles.qtyBtn}
                    className="btn btn-secondary"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              {/* Pricing breakdown */}
              <div style={styles.priceBreakdown}>
                <div style={styles.priceRow}>
                  <span>Market Price</span>
                  <span>${stock.price.toFixed(2)}</span>
                </div>
                <div style={{ ...styles.priceRow, fontWeight: '700', borderTop: '1px dashed rgba(255,255,255,0.08)', paddingTop: '0.75rem', marginTop: '0.5rem' }}>
                  <span>Estimated Total</span>
                  <span style={{ color: '#6366f1', fontSize: '1.2rem' }}>${totalPrice.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
              </div>

              {/* Order Buttons */}
              <div style={styles.btnRow}>
                <button 
                  onClick={handleBuy} 
                  className="btn btn-success" 
                  style={{ flex: 1 }}
                  disabled={portfolio.balance < totalPrice}
                >
                  Buy Shares
                </button>
                <button 
                  onClick={handleSell} 
                  className="btn btn-danger" 
                  style={{ flex: 1 }}
                  disabled={ownedQty < quantity}
                >
                  Sell Shares
                </button>
              </div>

              {/* Insufficient balance hint */}
              {portfolio.balance < totalPrice && (
                <span style={styles.insufficientHint}>
                  ⚠️ Insufficient virtual balance to execute this BUY order.
                </span>
              )}
              {ownedQty < quantity && quantity > 0 && ownedQty > 0 && (
                <span style={styles.insufficientHint}>
                  ⚠️ You only own {ownedQty} shares. Selling {quantity} is disabled.
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  loadingContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '60vh',
    color: '#94a3b8',
    fontSize: '1.2rem',
  },
  backLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    color: '#64748b',
    textDecoration: 'none',
    fontSize: '0.9rem',
    fontWeight: '600',
    marginBottom: '1.5rem',
    transition: 'color 0.2s',
  },
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  companyMeta: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  symbolText: {
    fontSize: '2.5rem',
    fontWeight: '800',
    color: '#f8fafc',
    letterSpacing: '-0.02em',
    lineHeight: '1',
  },
  nameText: {
    fontSize: '1.1rem',
    color: '#94a3b8',
    marginTop: '0.25rem',
  },
  priceMeta: {
    textAlign: 'right',
  },
  priceText: {
    fontSize: '2.4rem',
    fontWeight: '800',
    color: '#f8fafc',
    lineHeight: '1',
  },
  changeText: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    fontSize: '1rem',
    marginTop: '0.25rem',
  },
  leftColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  chartPanel: {
    padding: '1.5rem',
  },
  chartHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginBottom: '1.5rem',
  },
  panelTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#f8fafc',
  },
  chartWrapper: {
    height: '320px',
    width: '100%',
  },
  statsPanel: {
    padding: '1.5rem',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '1.25rem',
    marginTop: '1rem',
  },
  statItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
    padding: '0.75rem 1rem',
    backgroundColor: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.04)',
    borderRadius: '8px',
  },
  statItemLabel: {
    fontSize: '0.75rem',
    color: '#64748b',
    textTransform: 'uppercase',
  },
  statItemVal: {
    fontSize: '1.1rem',
    fontWeight: '600',
    color: '#cbd5e1',
  },
  rightColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  holdingsPanel: {
    padding: '1.5rem',
  },
  holdingsGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    marginTop: '1rem',
  },
  holdingsItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.75rem',
    backgroundColor: '#0a0c10',
    borderRadius: '8px',
  },
  holdingsText: {
    display: 'flex',
    flexDirection: 'column',
  },
  holdingsLabel: {
    fontSize: '0.7rem',
    color: '#64748b',
    textTransform: 'uppercase',
  },
  holdingsVal: {
    fontSize: '0.95rem',
    fontWeight: '600',
    color: '#cbd5e1',
  },
  tradePanel: {
    padding: '1.5rem',
  },
  tradeForm: {
    marginTop: '1rem',
  },
  qtyContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  qtyBtn: {
    width: '40px',
    height: '40px',
    padding: '0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyInput: {
    flex: 1,
    height: '40px',
    textAlign: 'center',
    backgroundColor: '#0a0c10',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '8px',
    color: '#f8fafc',
    fontSize: '1.1rem',
    fontWeight: '700',
    outline: 'none',
  },
  priceBreakdown: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    padding: '1rem',
    borderRadius: '8px',
    margin: '1.5rem 0',
  },
  priceRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.9rem',
    color: '#94a3b8',
    marginBottom: '0.25rem',
  },
  btnRow: {
    display: 'flex',
    gap: '1rem',
  },
  insufficientHint: {
    display: 'block',
    fontSize: '0.75rem',
    color: '#f59e0b',
    marginTop: '0.75rem',
    textAlign: 'center',
  }
};

export default StockDetail;
