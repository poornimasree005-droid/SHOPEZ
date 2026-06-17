# ShopEZ: Stock Market & Trading Platform

ShopEZ is a next-generation MERN stack stock trading simulation and investment portfolio tracker. It combines real-time-like market updates, interactive charting, and seamless transaction simulation with a premium, responsive interface.

## 🔗 Project Links

*   **GitHub Repository**: [https://github.com/Poojithapoori/ShopEZ-Stock-Trading](https://github.com/Poojithapoori/ShopEZ-Stock-Trading)
*   **Live Demo App**: [https://shopez-stock-trading.vercel.app/](https://shopez-stock-trading.vercel.app/)
*   **Local Demo App**: [http://localhost:5173](http://localhost:5173)

## 🚀 Key Features

### 1. User Authentication & Authorization (JWT-based)
*   Secure user registration and login with bcrypt-encrypted passwords.
*   Role-based access control: **User** (Investor/Trader) and **Admin** (Moderator).

### 2. Live Market Dashboard
*   Simulated or API-polled real-time stock price updates.
*   Dynamic searching and filtering of stocks by company name or ticker symbol.

### 3. Trade Simulator (Virtual Balance)
*   Traders start with a virtual balance (e.g., $10,000) to buy and sell stocks.
*   Instant balance updates and transaction logs for auditing.

### 4. Interactive Charts & Data Visualization
*   Historical price visualization using **Chart.js** or **Recharts**.
*   Profit/loss calculations and holding breakdown.

### 5. Admin Control Panel
*   Monitor user activities, audit system transactions.
*   Add, update, or remove stock listings.

## 🛠️ Technology Stack

*   **Frontend**: React.js, Tailwind CSS (or Bootstrap), Axios, Chart.js, Lucide Icons.
*   **Backend**: Node.js, Express.js, JWT, Bcrypt.js.
*   **Database**: MongoDB, Mongoose ODM.

---

## 📁 Folder Structure

```
├── backend/
│   ├── config/          # Database configuration
│   ├── controllers/     # Route logic controllers
│   ├── middleware/      # Auth and admin protection
│   ├── models/          # User, Stock, Transaction, Portfolio schemas
│   ├── routes/          # REST API routing
│   ├── server.js        # Entry point
│   └── .env             # Environment variables
└── frontend/
    ├── public/
    └── src/
        ├── components/  # Nav, Charts, ProtectedRoute
        ├── context/     # AuthContext for global state
        ├── pages/       # Dashboard, Portfolio, StockDetail, Admin, Auth
        ├── App.jsx
        └── index.css    # Premium CSS design
```

## ⚙️ Local Setup Instructions

### Backend Configuration
1. Navigate to `/backend` directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file with:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/shopez-stock-trading
   JWT_SECRET=your_super_secret_jwt_key
   ```
4. Start backend server:
   ```bash
   npm run dev
   ```

### Frontend Configuration
1. Navigate to `/frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start development server:
   ```bash
   npm run dev
   ```
