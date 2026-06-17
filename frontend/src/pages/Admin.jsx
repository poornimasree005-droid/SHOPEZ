import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Plus, Edit2, Trash2, Shield, Settings, History, Check } from 'lucide-react';

const Admin = () => {
  const [stocks, setStocks] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Create stock state
  const [symbol, setSymbol] = useState('');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  
  // Edit stock state
  const [editingId, setEditingId] = useState(null);
  const [editPrice, setEditPrice] = useState('');

  // Messages
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const { API_BASE } = useAuth();

  const fetchData = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      setSuccessMsg('');
      
      const stocksRes = await axios.get(`${API_BASE}/stocks`);
      const txsRes = await axios.get(`${API_BASE}/trade/admin/transactions`);

      if (stocksRes.data.success) setStocks(stocksRes.data.data);
      if (txsRes.data.success) setTransactions(txsRes.data.data);
    } catch (err) {
      console.error('Error fetching admin data:', err.message);
      setErrorMsg('Unauthorized or failed to fetch administrative data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateStock = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    if (!symbol || !name || !price) {
      setErrorMsg('Please populate all fields to create a listing');
      return;
    }

    try {
      const res = await axios.post(`${API_BASE}/stocks`, {
        symbol: symbol.toUpperCase().trim(),
        name: name.trim(),
        price: Number(price)
      });

      if (res.data.success) {
        setSuccessMsg(`Successfully listed ${symbol.toUpperCase()} - ${name}`);
        setSymbol('');
        setName('');
        setPrice('');
        fetchData();
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to list stock');
    }
  };

  const handleStartEdit = (stock) => {
    setEditingId(stock._id);
    setEditPrice(stock.price);
  };

  const handleSavePrice = async (id, originalSymbol) => {
    setSuccessMsg('');
    setErrorMsg('');
    try {
      const res = await axios.put(`${API_BASE}/stocks/${id}`, {
        price: Number(editPrice)
      });
      if (res.data.success) {
        setSuccessMsg(`Updated price for ${originalSymbol} to $${editPrice}`);
        setEditingId(null);
        fetchData();
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update price');
    }
  };

  const handleDeleteStock = async (id, originalSymbol) => {
    if (!window.confirm(`Are you sure you want to delete ${originalSymbol}? This action cannot be undone.`)) {
      return;
    }
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const res = await axios.delete(`${API_BASE}/stocks/${id}`);
      if (res.data.success) {
        setSuccessMsg(`Removed ${originalSymbol} listing from the market.`);
        fetchData();
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to remove listing');
    }
  };

  return (
    <div className="main-content">
      {/* Header */}
      <div style={styles.header} className="glass-panel">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <Shield size={28} color="#f59e0b" />
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: '700' }}>Admin Control Center</h1>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Configure trade equities, manage price index structures, and audit transaction ledgers.</p>
          </div>
        </div>
      </div>

      {successMsg && (
        <div className="alert-box alert-success">
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="alert-box alert-error">
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Grid panels */}
      <div className="dashboard-grid">
        {/* Left Panel: Create and Manage listings */}
        <div style={styles.leftColumn}>
          {/* Create Listing Form */}
          <div className="glass-panel" style={styles.panel}>
            <div style={styles.panelHeader}>
              <Plus size={20} color="#f59e0b" />
              <h2 style={styles.panelTitle}>List New stock</h2>
            </div>
            
            <form onSubmit={handleCreateStock} style={styles.formInline}>
              <div style={{ flex: '1', minWidth: '120px' }}>
                <label className="form-label" htmlFor="admin-symbol">Symbol</label>
                <input
                  id="admin-symbol"
                  type="text"
                  placeholder="e.g. AAPL"
                  className="form-input"
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value)}
                  required
                />
              </div>
              <div style={{ flex: '2', minWidth: '180px' }}>
                <label className="form-label" htmlFor="admin-name">Company Name</label>
                <input
                  id="admin-name"
                  type="text"
                  placeholder="e.g. Apple Inc."
                  className="form-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div style={{ flex: '1', minWidth: '120px' }}>
                <label className="form-label" htmlFor="admin-price">Initial Price ($)</label>
                <input
                  id="admin-price"
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="e.g. 150.00"
                  className="form-input"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" style={styles.addBtn}>
                Add Listing
              </button>
            </form>
          </div>

          {/* Manage Listings Table */}
          <div className="glass-panel" style={styles.panel}>
            <div style={styles.panelHeader}>
              <Settings size={20} color="#f59e0b" />
              <h2 style={styles.panelTitle}>Active Market Listings</h2>
            </div>

            <div className="table-container">
              {loading ? (
                <div style={styles.noData}>Updating market listings...</div>
              ) : stocks.length > 0 ? (
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Ticker</th>
                      <th>Company Name</th>
                      <th>Price</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stocks.map((stock) => (
                      <tr key={stock._id}>
                        <td style={{ fontWeight: '700', color: '#f8fafc' }}>{stock.symbol}</td>
                        <td style={{ color: '#94a3b8' }}>{stock.name}</td>
                        <td>
                          {editingId === stock._id ? (
                            <input
                              type="number"
                              step="0.01"
                              value={editPrice}
                              onChange={(e) => setEditPrice(e.target.value)}
                              style={styles.editPriceInput}
                            />
                          ) : (
                            `$${stock.price.toFixed(2)}`
                          )}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div style={styles.actionGroup}>
                            {editingId === stock._id ? (
                              <button 
                                onClick={() => handleSavePrice(stock._id, stock.symbol)} 
                                className="btn btn-success" 
                                style={styles.actionBtn}
                                title="Save Price"
                              >
                                <Check size={14} />
                              </button>
                            ) : (
                              <button 
                                onClick={() => handleStartEdit(stock)} 
                                className="btn btn-secondary" 
                                style={styles.actionBtn}
                                title="Edit Price"
                              >
                                <Edit2 size={14} />
                              </button>
                            )}
                            <button 
                              onClick={() => handleDeleteStock(stock._id, stock.symbol)} 
                              className="btn btn-danger" 
                              style={styles.actionBtn}
                              title="Delete Stock"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div style={styles.noData}>No listings found.</div>
              )}
            </div>
          </div>
        </div>

        {/* Right Panel: Transaction Auditor */}
        <div style={styles.rightColumn}>
          <div className="glass-panel" style={styles.panel}>
            <div style={styles.panelHeader}>
              <History size={20} color="#f59e0b" />
              <h2 style={styles.panelTitle}>Platform Audit Ledger</h2>
            </div>
            
            <div style={styles.auditContainer}>
              {loading ? (
                <div style={styles.noData}>Auditing transaction files...</div>
              ) : transactions.length > 0 ? (
                transactions.map((tx) => {
                  const isBuy = tx.type === 'BUY';
                  const date = new Date(tx.timestamp);
                  return (
                    <div key={tx._id} style={styles.auditCard}>
                      <div style={styles.auditMeta}>
                        <span style={styles.auditDate}>{date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        <span style={isBuy ? styles.buyText : styles.sellText} className="badge">
                          {tx.type}
                        </span>
                      </div>
                      <div style={styles.auditDetails}>
                        <span>
                          <strong style={{ color: '#f8fafc' }}>{tx.user?.username || 'user'}</strong> (<code>{tx.user?.email || 'email'}</code>)
                        </span>
                        <span>
                          {isBuy ? 'bought' : 'sold'} <strong style={{ color: '#f8fafc' }}>{tx.quantity} {tx.symbol}</strong> @ ${tx.price.toFixed(2)}
                        </span>
                      </div>
                      <div style={styles.auditTotal}>
                        <span>Total Cost:</span>
                        <span style={{ color: isBuy ? '#f8fafc' : '#10b981', fontWeight: '700' }}>${tx.total.toFixed(2)}</span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div style={styles.noData}>No transaction logs exist in the system database.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  header: {
    padding: '1.5rem 2rem',
    borderRadius: '16px',
    marginBottom: '2rem',
  },
  leftColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  rightColumn: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  panel: {
    padding: '1.5rem',
    borderRadius: '12px',
  },
  panelHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '1.25rem',
    borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
    paddingBottom: '0.75rem',
  },
  panelTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#f8fafc',
  },
  formInline: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '1rem',
    alignItems: 'flex-end',
  },
  addBtn: {
    height: '42px',
    padding: '0 1.25rem',
    backgroundColor: '#6366f1',
  },
  editPriceInput: {
    width: '80px',
    backgroundColor: '#0a0c10',
    border: '1px solid #6366f1',
    borderRadius: '4px',
    color: '#f8fafc',
    padding: '4px',
    textAlign: 'center',
    outline: 'none',
    fontSize: '0.9rem',
    fontWeight: '600',
  },
  actionGroup: {
    display: 'inline-flex',
    gap: '0.5rem',
  },
  actionBtn: {
    padding: '4px 8px',
    height: '32px',
    width: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '6px',
  },
  auditContainer: {
    maxHeight: '520px',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    paddingRight: '4px',
  },
  auditCard: {
    backgroundColor: '#0a0c10',
    border: '1px solid rgba(255,255,255,0.04)',
    borderRadius: '8px',
    padding: '1rem',
    fontSize: '0.85rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.4rem',
  },
  auditMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  auditDate: {
    color: '#64748b',
    fontSize: '0.75rem',
  },
  buyText: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    color: '#94a3b8',
    fontSize: '0.65rem',
  },
  sellText: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    color: '#10b981',
    fontSize: '0.65rem',
  },
  auditDetails: {
    color: '#cbd5e1',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.1rem',
  },
  auditTotal: {
    display: 'flex',
    justifyContent: 'space-between',
    borderTop: '1px dashed rgba(255,255,255,0.05)',
    paddingTop: '0.4rem',
    color: '#94a3b8',
  },
  noData: {
    padding: '2rem',
    textAlign: 'center',
    color: '#64748b',
  }
};

export default Admin;
