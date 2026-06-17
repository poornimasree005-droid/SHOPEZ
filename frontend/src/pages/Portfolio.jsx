import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Wallet, Briefcase, TrendingUp, DollarSign, History, ArrowUpRight, ArrowDownRight } from 'lucide-react';

const Portfolio = () => {
  const [transactions, setTransactions] = useState([]);
  const [loadingTxs, setLoadingTxs] = useState(true);
  const { API_BASE, portfolio, loadPortfolio } = useAuth();
  const navigate = useNavigate();

  // Fetch transactions history
  const fetchTransactions = async () => {
    try {
      const res = await axios.get(`${API_BASE}/trade/transactions`);
      if (res.data.success) {
        setTransactions(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching transactions:', err.message);
    } finally {
      setLoadingTxs(false);
    }
  };

  useEffect(() => {
    loadPortfolio();
    fetchTransactions();
    
    // Poll updates every 6 seconds to update live values of holdings
    const interval = setInterval(() => {
      loadPortfolio();
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  // Calculate portfolio statistics
  let totalEquityVal = 0;
  let totalCost = 0;

  const holdingsList = portfolio.holdings.map(holding => {
    // Safely check if holding.stock is populated (it has price, change, etc.)
    const stockPrice = holding.stock ? holding.stock.price : holding.averageBuyPrice;
    const stockName = holding.stock ? holding.stock.name : 'Unknown Company';
    const currentVal = stockPrice * holding.quantity;
    const costBasis = holding.averageBuyPrice * holding.quantity;
    const profitLoss = currentVal - costBasis;
    const profitLossPct = costBasis > 0 ? (profitLoss / costBasis) * 100 : 0;

    totalEquityVal += currentVal;
    totalCost += costBasis;

    return {
      ...holding,
      name: stockName,
      price: stockPrice,
      currentValue: currentVal,
      costBasis,
      profitLoss,
      profitLossPct
    };
  });

  const totalPortfolioVal = portfolio.balance + totalEquityVal;
  const netProfitLoss = totalEquityVal - totalCost;
  const netProfitLossPct = totalCost > 0 ? (netProfitLoss / totalCost) * 100 : 0;
  const isNetUp = netProfitLoss >= 0;

  return (
    <div className="main-content">
      {/* Page Header */}
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: '700' }}>Investment Portfolio</h1>
        <p style={{ color: '#94a3b8' }}>Monitor your real-time performance and audit past transactions.</p>
      </div>

      {/* Summary Stats Cards Grid */}
      <div style={styles.statsGrid}>
        {/* Net Asset Value */}
        <div className="glass-panel stat-card">
          <div style={styles.statHeader}>
            <span className="stat-label">Net Asset Value (NAV)</span>
            <DollarSign size={18} color="#6366f1" />
          </div>
          <span className="stat-value">
            ${totalPortfolioVal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Balance + Equity</span>
        </div>

        {/* Account Balance */}
        <div className="glass-panel stat-card">
          <div style={styles.statHeader}>
            <span className="stat-label">Cash Balance</span>
            <Wallet size={18} color="#10b981" />
          </div>
          <span className="stat-value" style={{ color: '#10b981' }}>
            ${portfolio.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Available virtual funds</span>
        </div>

        {/* Equity Valuation */}
        <div className="glass-panel stat-card">
          <div style={styles.statHeader}>
            <span className="stat-label">Total Stock Value</span>
            <Briefcase size={18} color="#6366f1" />
          </div>
          <span className="stat-value">
            ${totalEquityVal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <span style={{ fontSize: '0.85rem', color: '#94a3b8' }}>Valued at market price</span>
        </div>

        {/* Total Profit/Loss */}
        <div className="glass-panel stat-card" style={{ borderBottom: isNetUp ? '3px solid #10b981' : '3px solid #ef4444' }}>
          <div style={styles.statHeader}>
            <span className="stat-label">Unrealized P&L</span>
            {isNetUp ? <ArrowUpRight size={18} color="#10b981" /> : <ArrowDownRight size={18} color="#ef4444" />}
          </div>
          <span className={`stat-value ${isNetUp ? 'up-trend' : 'down-trend'}`}>
            {isNetUp ? '+' : ''}${netProfitLoss.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
          <span style={{ fontSize: '0.85rem' }} className={isNetUp ? 'up-trend' : 'down-trend'}>
            {isNetUp ? '+' : ''}{netProfitLossPct.toFixed(2)}% returns
          </span>
        </div>
      </div>

      {/* Holdings Table */}
      <div className="glass-panel" style={styles.sectionPanel}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Your Holdings</h2>
          <span className="badge badge-user">{holdingsList.length} Positions</span>
        </div>

        <div className="table-container">
          {holdingsList.length > 0 ? (
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Ticker</th>
                  <th>Company Name</th>
                  <th>Shares Owned</th>
                  <th>Cost Basis Avg</th>
                  <th>Market Price</th>
                  <th>Current Value</th>
                  <th>Total Return</th>
                  <th style={{ textAlign: 'center' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {holdingsList.map((holding) => {
                  const isHoldingUp = holding.profitLoss >= 0;
                  return (
                    <tr key={holding.symbol} style={{ cursor: 'pointer' }} onClick={() => navigate(`/stocks/${holding.symbol}`)}>
                      <td style={{ fontWeight: '700', color: '#f8fafc' }}>{holding.symbol}</td>
                      <td style={{ color: '#94a3b8' }}>{holding.name}</td>
                      <td style={{ fontWeight: '600' }}>{holding.quantity}</td>
                      <td>${holding.averageBuyPrice.toFixed(2)}</td>
                      <td>${holding.price.toFixed(2)}</td>
                      <td style={{ fontWeight: '600' }}>${holding.currentValue.toFixed(2)}</td>
                      <td className={isHoldingUp ? 'up-trend' : 'down-trend'}>
                        {isHoldingUp ? `+$${holding.profitLoss.toFixed(2)}` : `-$${Math.abs(holding.profitLoss).toFixed(2)}`}
                        <div style={{ fontSize: '0.75rem', fontWeight: '500' }}>
                          ({isHoldingUp ? '+' : ''}{holding.profitLossPct.toFixed(2)}%)
                        </div>
                      </td>
                      <td style={{ textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
                        <button 
                          onClick={() => navigate(`/stocks/${holding.symbol}`)} 
                          className="btn btn-secondary"
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                        >
                          Trade
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div style={styles.noData}>
              <span>You do not own any equities. Visit the Market Dashboard to make your first trade.</span>
            </div>
          )}
        </div>
      </div>

      {/* Transaction History Logs */}
      <div className="glass-panel" style={styles.sectionPanel}>
        <div style={styles.sectionHeader}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <History size={20} color="#6366f1" />
            <h2 style={styles.sectionTitle}>Transaction History</h2>
          </div>
          <span className="badge badge-user">{transactions.length} Logs</span>
        </div>

        <div className="table-container">
          {loadingTxs ? (
            <div style={styles.noData}>Auditing transaction history...</div>
          ) : transactions.length > 0 ? (
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Ticker</th>
                  <th>Action</th>
                  <th>Quantity</th>
                  <th>Executed Price</th>
                  <th>Net Amount</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => {
                  const isBuy = tx.type === 'BUY';
                  const date = new Date(tx.timestamp);
                  return (
                    <tr key={tx._id}>
                      <td style={{ color: '#94a3b8' }}>
                        {date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td style={{ fontWeight: '700', color: '#f8fafc' }}>{tx.symbol}</td>
                      <td>
                        <span style={isBuy ? styles.buyBadge : styles.sellBadge}>
                          {tx.type}
                        </span>
                      </td>
                      <td style={{ fontWeight: '600' }}>{tx.quantity}</td>
                      <td>${tx.price.toFixed(2)}</td>
                      <td style={{ fontWeight: '700', color: isBuy ? '#f8fafc' : '#10b981' }}>
                        {isBuy ? `-$${tx.total.toFixed(2)}` : `+$${tx.total.toFixed(2)}`}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div style={styles.noData}>
              <span>Your transaction ledger is empty.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2rem',
  },
  statHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.5rem',
  },
  sectionPanel: {
    padding: '2rem',
    borderRadius: '16px',
    marginBottom: '2rem',
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.5rem',
  },
  sectionTitle: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: '#f8fafc',
  },
  buyBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    color: '#cbd5e1',
    padding: '2px 6px',
    borderRadius: '4px',
    fontSize: '0.75rem',
    fontWeight: '700',
  },
  sellBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    border: '1px solid rgba(16, 185, 129, 0.2)',
    color: '#10b981',
    padding: '2px 6px',
    borderRadius: '4px',
    fontSize: '0.75rem',
    fontWeight: '700',
  },
  noData: {
    padding: '3rem',
    textAlign: 'center',
    color: '#64748b',
    fontSize: '1rem',
  }
};

export default Portfolio;
