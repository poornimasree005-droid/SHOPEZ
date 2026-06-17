import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Search, ArrowUpRight, ArrowDownRight, RefreshCw, Eye } from 'lucide-react';

const Dashboard = () => {
  const [stocks, setStocks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('ALL'); // ALL, GAINERS, LOSERS
  const [isRefreshing, setIsRefreshing] = useState(false);
  const { API_BASE, loadPortfolio } = useAuth();
  const navigate = useNavigate();

  // Fetch stocks from API
  const fetchStocks = async (silent = false) => {
    try {
      if (!silent) setIsRefreshing(true);
      const res = await axios.get(`${API_BASE}/stocks?search=${searchTerm}`);
      if (res.data.success) {
        setStocks(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching stocks:', err.message);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Run stock price simulation poll
  const triggerSimulation = async () => {
    try {
      await axios.post(`${API_BASE}/stocks/simulate-fluctuations`);
      await fetchStocks(true);
      await loadPortfolio(); // update virtual balance and stock valuation dynamically
    } catch (err) {
      console.error('Error simulating price change:', err.message);
    }
  };

  // Search input change triggers fetch
  useEffect(() => {
    fetchStocks(true);
  }, [searchTerm]);

  // Interval polling
  useEffect(() => {
    fetchStocks();
    
    // Trigger price changes every 6 seconds to simulate live stock ticker
    const simInterval = setInterval(() => {
      triggerSimulation();
    }, 6000);

    return () => clearInterval(simInterval);
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await triggerSimulation();
    setIsRefreshing(false);
  };

  // Filter stocks
  const filteredStocks = stocks.filter(stock => {
    if (filter === 'GAINERS') return stock.changePercent > 0;
    if (filter === 'LOSERS') return stock.changePercent < 0;
    return true;
  });

  // Calculate market indicators
  const gainers = [...stocks].sort((a, b) => b.changePercent - a.changePercent);
  const topGainer = gainers[0];
  const topLoser = [...stocks].sort((a, b) => a.changePercent - b.changePercent)[0];

  return (
    <div className="main-content">
      {/* Welcome Banner */}
      <div style={styles.banner} className="glass-panel">
        <div>
          <h1 style={styles.bannerTitle}>Live Market Dashboard</h1>
          <p style={styles.bannerText}>Track live price changes, analyze historical data, and simulate portfolio growth in real-time.</p>
        </div>
        <button 
          onClick={handleRefresh} 
          style={styles.refreshBtn} 
          className="btn btn-secondary"
          disabled={isRefreshing}
        >
          <RefreshCw size={18} className={isRefreshing ? 'spin-anim' : ''} />
          {isRefreshing ? 'Syncing...' : 'Sync Market'}
        </button>
      </div>

      {/* Top Gainers / Losers Summary Widgets */}
      <div style={styles.widgetsGrid}>
        {/* Top Gainer Card */}
        {topGainer && (
          <div 
            onClick={() => navigate(`/stocks/${topGainer.symbol}`)}
            style={{ ...styles.widgetCard, borderLeft: '4px solid #10b981' }} 
            className="glass-panel"
          >
            <div style={styles.widgetHeader}>
              <span className="badge badge-user" style={{ backgroundColor: 'rgba(16,185,129,0.1)', color: '#10b981' }}>Top Gainer</span>
              <ArrowUpRight size={20} color="#10b981" />
            </div>
            <div style={styles.widgetSymbol}>{topGainer.symbol}</div>
            <div style={styles.widgetName}>{topGainer.name}</div>
            <div style={styles.widgetPriceRow}>
              <span style={styles.widgetPrice}>${topGainer.price.toFixed(2)}</span>
              <span className="up-trend">+{topGainer.changePercent.toFixed(2)}%</span>
            </div>
          </div>
        )}

        {/* Top Loser Card */}
        {topLoser && (
          <div 
            onClick={() => navigate(`/stocks/${topLoser.symbol}`)}
            style={{ ...styles.widgetCard, borderLeft: '4px solid #ef4444' }} 
            className="glass-panel"
          >
            <div style={styles.widgetHeader}>
              <span className="badge badge-admin" style={{ backgroundColor: 'rgba(239,68,68,0.1)', color: '#ef4444' }}>Top Loser</span>
              <ArrowDownRight size={20} color="#ef4444" />
            </div>
            <div style={styles.widgetSymbol}>{topLoser.symbol}</div>
            <div style={styles.widgetName}>{topLoser.name}</div>
            <div style={styles.widgetPriceRow}>
              <span style={styles.widgetPrice}>${topLoser.price.toFixed(2)}</span>
              <span className="down-trend">{topLoser.changePercent.toFixed(2)}%</span>
            </div>
          </div>
        )}

        {/* Market Stats Card */}
        <div style={styles.widgetCard} className="glass-panel">
          <div style={styles.widgetHeader}>
            <span className="badge badge-user" style={{ backgroundColor: 'rgba(99,102,241,0.1)', color: '#6366f1' }}>Overview</span>
          </div>
          <div style={styles.widgetSymbol}>ACTIVE SYMBOLS</div>
          <div style={styles.widgetName}>Total listed stocks on platform</div>
          <div style={styles.widgetPriceRow}>
            <span style={styles.widgetPrice}>{stocks.length} Tickers</span>
            <span style={{ color: '#94a3b8' }}>Real-time update</span>
          </div>
        </div>
      </div>

      {/* Main Stock Browser Panel */}
      <div className="glass-panel" style={styles.tablePanel}>
        <div style={styles.tablePanelHeader}>
          {/* Filters tabs */}
          <div style={styles.tabs}>
            <button 
              onClick={() => setFilter('ALL')} 
              style={filter === 'ALL' ? { ...styles.tabBtn, ...styles.activeTabBtn } : styles.tabBtn}
            >
              All Equities
            </button>
            <button 
              onClick={() => setFilter('GAINERS')} 
              style={filter === 'GAINERS' ? { ...styles.tabBtn, ...styles.activeTabBtn } : styles.tabBtn}
            >
              Top Gainers
            </button>
            <button 
              onClick={() => setFilter('LOSERS')} 
              style={filter === 'LOSERS' ? { ...styles.tabBtn, ...styles.activeTabBtn } : styles.tabBtn}
            >
              Top Losers
            </button>
          </div>

          {/* Search Box */}
          <div style={styles.searchContainer}>
            <Search size={18} style={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search by symbol or name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={styles.searchInput}
            />
          </div>
        </div>

        {/* Stock Listings Table */}
        <div className="table-container">
          {filteredStocks.length > 0 ? (
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Ticker</th>
                  <th>Company Name</th>
                  <th>Last Price</th>
                  <th>Today's Change</th>
                  <th>Percent Change</th>
                  <th style={{ textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredStocks.map((stock) => {
                  const isUp = stock.changePercent >= 0;
                  return (
                    <tr key={stock._id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/stocks/${stock.symbol}`)}>
                      <td style={{ fontWeight: '700', color: '#f8fafc', fontSize: '1.05rem' }}>{stock.symbol}</td>
                      <td style={{ color: '#94a3b8' }}>{stock.name}</td>
                      <td style={{ fontWeight: '600' }}>${stock.price.toFixed(2)}</td>
                      <td className={isUp ? 'up-trend' : 'down-trend'}>
                        {isUp ? `+$${stock.change.toFixed(2)}` : `-$${Math.abs(stock.change).toFixed(2)}`}
                      </td>
                      <td>
                        <span style={isUp ? styles.upBadge : styles.downBadge}>
                          {isUp ? `+${stock.changePercent.toFixed(2)}%` : `${stock.changePercent.toFixed(2)}%`}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                        <button 
                          onClick={() => navigate(`/stocks/${stock.symbol}`)} 
                          className="btn btn-secondary"
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', gap: '0.25rem' }}
                        >
                          <Eye size={14} />
                          Analyze
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div style={styles.noData}>
              <span>No stock listings match your filters.</span>
            </div>
          )}
        </div>
      </div>
      
      {/* Simple Inline Animation style */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .spin-anim {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
};

const styles = {
  banner: {
    padding: '2rem',
    borderRadius: '16px',
    marginBottom: '2rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  bannerTitle: {
    fontSize: '2rem',
    fontWeight: '700',
    color: '#f8fafc',
    letterSpacing: '-0.02em',
  },
  bannerText: {
    color: '#94a3b8',
    marginTop: '0.5rem',
    fontSize: '1rem',
  },
  refreshBtn: {
    padding: '0.65rem 1.25rem',
    fontSize: '0.9rem',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  widgetsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2rem',
  },
  widgetCard: {
    padding: '1.5rem',
    borderRadius: '12px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  widgetHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  widgetSymbol: {
    fontSize: '0.75rem',
    color: '#64748b',
    fontWeight: '700',
    letterSpacing: '0.05em',
  },
  widgetName: {
    fontSize: '1.15rem',
    fontWeight: '600',
    color: '#f8fafc',
    marginBottom: '0.5rem',
  },
  widgetPriceRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  widgetPrice: {
    fontSize: '1.6rem',
    fontWeight: '700',
  },
  tablePanel: {
    padding: '2rem',
    borderRadius: '16px',
  },
  tablePanelHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
    marginBottom: '1.5rem',
  },
  tabs: {
    display: 'flex',
    backgroundColor: '#0a0c10',
    padding: '4px',
    borderRadius: '8px',
    border: '1px solid rgba(255, 255, 255, 0.06)',
  },
  tabBtn: {
    padding: '0.5rem 1rem',
    fontSize: '0.85rem',
    fontWeight: '600',
    color: '#64748b',
    background: 'none',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  activeTabBtn: {
    color: '#f8fafc',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  searchContainer: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    maxWidth: '300px',
  },
  searchIcon: {
    position: 'absolute',
    left: '12px',
    color: '#64748b',
  },
  searchInput: {
    width: '100%',
    backgroundColor: '#0a0c10',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    borderRadius: '8px',
    color: '#f8fafc',
    padding: '0.5rem 1rem 0.5rem 2.5rem',
    fontSize: '0.9rem',
    fontFamily: "'Outfit', sans-serif",
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  upBadge: {
    backgroundColor: 'rgba(16,185,129,0.1)',
    color: '#10b981',
    padding: '4px 8px',
    borderRadius: '6px',
    fontWeight: '700',
    fontSize: '0.875rem',
  },
  downBadge: {
    backgroundColor: 'rgba(239,68,68,0.1)',
    color: '#ef4444',
    padding: '4px 8px',
    borderRadius: '6px',
    fontWeight: '700',
    fontSize: '0.875rem',
  },
  noData: {
    padding: '3rem',
    textAlign: 'center',
    color: '#64748b',
    fontSize: '1rem',
  }
};

export default Dashboard;
