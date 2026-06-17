const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const DB_FILE = path.join(__dirname, 'db.json');

// Helper to read/write JSON file
const readData = () => {
  if (!fs.existsSync(DB_FILE)) {
    const initialData = {
      users: [],
      stocks: [],
      portfolios: [],
      transactions: []
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialData, null, 2));
    return initialData;
  }
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch (e) {
    return { users: [], stocks: [], portfolios: [], transactions: [] };
  }
};

const writeData = (data) => {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

// Generate Mock IDs
const generateId = () => Math.random().toString(36).substring(2, 9);

class User {
  constructor(data) {
    Object.assign(this, data);
  }

  static async deleteMany() {
    const data = readData();
    data.users = [];
    writeData(data);
    return { deletedCount: data.users.length };
  }

  static findOne(query) {
    const data = readData();
    let found = null;

    if (query.$or) {
      found = data.users.find(u => 
        query.$or.some(q => {
          if (q.email && u.email === q.email) return true;
          if (q.username && u.username === q.username) return true;
          return false;
        })
      );
    } else if (query.email) {
      found = data.users.find(u => u.email === query.email);
    } else if (query.username) {
      found = data.users.find(u => u.username === query.username);
    }

    const instance = found ? new User(found) : null;
    const chain = {
      select: (fields) => chain,
      exec: async () => instance,
      then: (resolve) => resolve(instance)
    };
    return chain;
  }

  static findById(id) {
    const data = readData();
    const found = data.users.find(u => u._id === id.toString());
    const instance = found ? new User(found) : null;
    const chain = {
      select: (fields) => chain,
      exec: async () => instance,
      then: (resolve) => resolve(instance)
    };
    return chain;
  }

  static select(fields) {
    // For schema queries, returning this to allow chaining if needed
    return this;
  }

  static async create(userData) {
    const data = readData();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);

    const newUser = {
      _id: generateId(),
      username: userData.username,
      email: userData.email,
      password: hashedPassword,
      role: userData.role || 'USER',
      createdAt: new Date()
    };

    data.users.push(newUser);
    writeData(data);

    return new User(newUser);
  }

  async matchPassword(enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
  }
}

class Stock {
  constructor(data) {
    Object.assign(this, data);
  }

  static async deleteMany() {
    const data = readData();
    data.stocks = [];
    writeData(data);
    return { deletedCount: data.stocks.length };
  }

  static async find(query = {}) {
    const data = readData();
    let stocks = data.stocks;

    if (query.$or) {
      const searchTerms = query.$or.map(q => q.symbol ? q.symbol.$regex : q.name.$regex);
      const option = 'i';
      stocks = stocks.filter(s => 
        searchTerms.some(term => {
          const regex = new RegExp(term, option);
          return regex.test(s.symbol) || regex.test(s.name);
        })
      );
    }

    return stocks.map(s => new Stock(s));
  }

  static async findOne(query) {
    const data = readData();
    let found = null;

    if (query.symbol) {
      found = data.stocks.find(s => s.symbol === query.symbol.toUpperCase());
    }

    if (!found) return null;
    return new Stock(found);
  }

  static async findById(id) {
    const data = readData();
    const found = data.stocks.find(s => s._id === id.toString());
    if (!found) return null;
    return new Stock(found);
  }

  static async create(stockData) {
    const data = readData();
    const newStock = {
      _id: generateId(),
      symbol: stockData.symbol.toUpperCase(),
      name: stockData.name,
      price: stockData.price,
      change: stockData.change || 0,
      changePercent: stockData.changePercent || 0,
      high: stockData.high || stockData.price,
      low: stockData.low || stockData.price,
      open: stockData.open || stockData.price,
      volume: stockData.volume || 0,
      history: stockData.history || [{ date: new Date(), price: stockData.price }],
      updatedAt: new Date()
    };

    data.stocks.push(newStock);
    writeData(data);
    return new Stock(newStock);
  }

  static async findByIdAndUpdate(id, updateData, options = {}) {
    const data = readData();
    const index = data.stocks.findIndex(s => s._id === id.toString());
    if (index === -1) return null;

    // Apply updates
    data.stocks[index] = { ...data.stocks[index], ...updateData, updatedAt: new Date() };
    writeData(data);

    return new Stock(data.stocks[index]);
  }

  async deleteOne() {
    const data = readData();
    data.stocks = data.stocks.filter(s => s._id !== this._id);
    writeData(data);
    return { deletedCount: 1 };
  }

  async save() {
    const data = readData();
    const index = data.stocks.findIndex(s => s._id === this._id);
    
    const plainObj = { ...this };
    delete plainObj.save;
    delete plainObj.deleteOne;

    if (index !== -1) {
      data.stocks[index] = plainObj;
    } else {
      data.stocks.push(plainObj);
    }
    writeData(data);
    return this;
  }
}

class Portfolio {
  constructor(data) {
    Object.assign(this, data);
  }

  static async deleteMany() {
    const data = readData();
    data.portfolios = [];
    writeData(data);
    return { deletedCount: data.portfolios.length };
  }

  static async findOne(query) {
    const data = readData();
    const found = data.portfolios.find(p => p.user === query.user.toString());
    if (!found) return null;
    return new Portfolio(found);
  }

  static async create(portfolioData) {
    const data = readData();
    const newPortfolio = {
      user: portfolioData.user.toString(),
      balance: portfolioData.balance !== undefined ? portfolioData.balance : 10000,
      holdings: portfolioData.holdings || [],
      updatedAt: new Date()
    };
    data.portfolios.push(newPortfolio);
    writeData(data);
    return new Portfolio(newPortfolio);
  }

  populate(options) {
    // Implement population
    const data = readData();
    const populatedHoldings = this.holdings.map(holding => {
      const stockDetail = data.stocks.find(s => s._id === holding.stock || s.symbol === holding.symbol);
      return {
        ...holding,
        stock: stockDetail ? {
          _id: stockDetail._id,
          name: stockDetail.name,
          price: stockDetail.price,
          change: stockDetail.change,
          changePercent: stockDetail.changePercent
        } : null
      };
    });

    this.holdings = populatedHoldings;
    
    // Return a promise-like object that resolves to this instance
    return {
      exec: async () => this,
      then: (resolve) => resolve(this)
    };
  }

  async save() {
    const data = readData();
    const index = data.portfolios.findIndex(p => p.user === this.user);
    
    const plainObj = { ...this };
    delete plainObj.save;
    delete plainObj.populate;

    // Clean up populated stock fields back to ID if necessary
    plainObj.holdings = plainObj.holdings.map(h => {
      const cleanHolding = { ...h };
      if (h.stock && typeof h.stock === 'object') {
        cleanHolding.stock = h.stock._id;
      }
      return cleanHolding;
    });

    if (index !== -1) {
      data.portfolios[index] = plainObj;
    } else {
      data.portfolios.push(plainObj);
    }
    writeData(data);
    return this;
  }
}

class Transaction {
  constructor(data) {
    Object.assign(this, data);
  }

  static find(query = {}) {
    const data = readData();
    let txs = data.transactions;

    if (query.user) {
      txs = txs.filter(t => t.user === query.user.toString());
    }

    const instances = txs.map(t => new Transaction(t));

    // Support chaining for sort and populate
    const chain = {
      sort: (sortOption) => {
        instances.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        return chain;
      },
      populate: (path, fields) => {
        instances.forEach(t => {
          if (path.includes('user') || path === 'user') {
            const u = data.users.find(user => user._id === t.user);
            t.user = u ? { username: u.username, email: u.email } : null;
          }
          if (path.includes('stock') || path === 'stock') {
            const s = data.stocks.find(stock => stock._id === t.stock);
            t.stock = s ? { name: s.name } : null;
          }
        });
        return chain;
      },
      exec: async () => instances,
      then: (resolve) => resolve(instances)
    };

    return chain;
  }

  static async create(txData) {
    const data = readData();
    const newTx = {
      _id: generateId(),
      user: txData.user.toString(),
      stock: txData.stock.toString(),
      symbol: txData.symbol.toUpperCase(),
      type: txData.type,
      quantity: txData.quantity,
      price: txData.price,
      total: txData.total,
      timestamp: new Date()
    };
    data.transactions.push(newTx);
    writeData(data);
    return new Transaction(newTx);
  }
}

module.exports = {
  User,
  Stock,
  Portfolio,
  Transaction
};
