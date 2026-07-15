# FinWise – Personal Finance Dashboard

A full-stack finance tracking app:
- **Backend**: Node.js + Express + MySQL (JWT auth, REST API)
- **Mobile App**: React Native + Expo (Android/iOS)

Modules included: Auth (Login/Register/Forgot Password), Home Dashboard, Transactions
(income & expense), Analytics (Pie/Bar/Line charts), Investments (Gold & Fixed Deposit),
Savings Goals, Profile.

---

## 0. What you need installed first

| Tool | Check version | Install from |
|---|---|---|
| Node.js (v18+) | `node -v` | https://nodejs.org |
| MySQL (v8+) | `mysql --version` | https://dev.mysql.com/downloads/ |
| VS Code | — | https://code.visualstudio.com |
| Expo Go app (on your phone) | — | Play Store / App Store |

In VS Code, install the extension **"ES7+ React/Redux/React-Native snippets"** (optional, helps).

---

## 1. Unzip the project

Extract the zip. You'll get this structure:

```
FinWise/
├── backend/        ← Node.js/Express API
├── database/
│   └── schema.sql   ← MySQL table definitions
└── mobile/          ← React Native/Expo app
```

Open the **`FinWise` folder** in VS Code: `File → Open Folder`.

---

## 2. Set up the MySQL database

1. Open a terminal (VS Code → Terminal → New Terminal) or MySQL Workbench.
2. Log into MySQL:
   ```bash
   mysql -u root -p
   ```
3. Run the schema file to create the database and tables:
   ```bash
   source /full/path/to/FinWise/database/schema.sql;
   ```
   (or from a normal terminal, without logging in first: `mysql -u root -p < database/schema.sql`)
4. Confirm it worked:
   ```sql
   USE finwise_db;
   SHOW TABLES;
   -- Should list: users, transactions, investments, goals
   ```

---

## 3. Run the backend (API server)

Open a terminal in VS Code, inside the `backend` folder:

```bash
cd FinWise/backend
npm install
```

Create your real `.env` file from the example:

```bash
cp .env.example .env
```

Open `.env` and fill in your actual MySQL password and a random JWT secret:

```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_actual_mysql_password
DB_NAME=finwise_db
JWT_SECRET=any_long_random_string_here
```

Start the server:

```bash
npm run dev
```

You should see:
```
🚀 FinWise API server running on http://localhost:5000
✅ MySQL connected successfully
```

Test it works by opening `http://localhost:5000` in a browser — you should see a JSON success message.

Leave this terminal running. Open a **second terminal** for the mobile app.

---

## 4. Run the mobile app (Expo)

```bash
cd FinWise/mobile
npm install
```

### Important: point the app at your backend

Phones (even in Expo Go on the same Wi-Fi) cannot reach `localhost` — that word means
"this device" to your phone, not your computer. You must use your computer's **LAN IP address**.

1. Find your computer's local IP:
   - **Windows**: `ipconfig` → look for "IPv4 Address" (e.g. `192.168.1.10`)
   - **Mac/Linux**: `ifconfig` or `ipconfig getifaddr en0` (e.g. `192.168.1.10`)
2. Open `mobile/src/api/axiosInstance.js` and change this line:
   ```js
   export const API_BASE_URL = 'http://localhost:5000/api';
   ```
   to:
   ```js
   export const API_BASE_URL = 'http://192.168.1.10:5000/api'; // use YOUR IP
   ```
3. Make sure your phone and computer are on the **same Wi-Fi network**.
4. Make sure your computer's firewall allows incoming connections on port 5000.

### Start Expo

```bash
npx expo start
```

A QR code appears in the terminal (and a browser tab opens).

- **On your phone**: open the **Expo Go** app → scan the QR code.
- **On an Android emulator**: press `a` in the terminal.
- **On an iOS simulator (Mac only)**: press `i` in the terminal.

The app should load, showing the Splash screen → Login screen.

---

## 5. Using the app

1. Tap **Sign Up**, create an account (name, email, password).
2. You'll land on the **Home** dashboard (all values start at ₹0).
3. Use **Quick Actions** or the **Transactions** tab to add income/expenses.
4. Check the **Analytics** tab for charts once you have a few transactions.
5. Add **Investments** (Gold / Fixed Deposit) from the Home quick actions.
6. Create **Savings Goals** and track progress bars.
7. Manage your account from **Profile** (edit name, change password, logout).

---

## 6. Common issues

| Problem | Fix |
|---|---|
| `MySQL connection failed` in backend terminal | Check `.env` password/DB name are correct, and MySQL service is running |
| App shows "Network Error" on login | You're still using `localhost` in `axiosInstance.js` — switch to your LAN IP (step 4) |
| `npm install` fails on mobile with peer-dependency errors | Run `npm install --legacy-peer-deps` |
| Port 5000 already in use | Change `PORT` in backend `.env`, and update `API_BASE_URL` to match |
| Charts show "Not enough data yet" | Add at least 2–3 transactions across different months/categories |

---

## 7. Project structure reference

```
backend/
├── config/db.js              # MySQL connection pool
├── middleware/auth.js        # JWT verification middleware
├── controllers/               # Business logic per module
├── routes/                    # Express route definitions
├── server.js                  # App entry point
└── .env                       # Your local secrets (not committed)

mobile/
├── App.js                     # Entry point
├── src/
│   ├── api/axiosInstance.js   # Axios + JWT header injection
│   ├── context/AuthContext.js # Global login state
│   ├── theme/colors.js        # Light/Dark theme tokens
│   ├── navigation/            # Stack + Tab navigators
│   ├── components/            # Reusable UI (buttons, cards, inputs)
│   └── screens/                # Auth, Home, Transactions, Analytics, Investments, Goals, Profile
```

---

## 8. API Reference (quick)

Base URL: `http://<your-ip>:5000/api`

| Method | Endpoint | Auth? | Description |
|---|---|---|---|
| POST | `/auth/register` | No | Create account |
| POST | `/auth/login` | No | Log in, returns JWT |
| POST | `/auth/forgot-password` | No | Reset password by email |
| GET | `/dashboard/summary` | Yes | Home screen stats |
| GET/POST | `/transactions` | Yes | List / create transaction |
| PUT/DELETE | `/transactions/:id` | Yes | Update / delete transaction |
| GET/POST | `/investments` | Yes | List / create investment |
| PUT/DELETE | `/investments/:id` | Yes | Update / delete investment |
| GET/POST | `/goals` | Yes | List / create savings goal |
| PUT/DELETE | `/goals/:id` | Yes | Update / delete goal |
| GET | `/analytics/expense-by-category` | Yes | Pie chart data |
| GET | `/analytics/monthly-income-expense` | Yes | Bar chart data |
| GET | `/analytics/savings-growth` | Yes | Line chart data |
| GET | `/analytics/investment-growth` | Yes | Line chart data |
| GET | `/analytics/summary` | Yes | Totals + top category |

All authenticated routes require header: `Authorization: Bearer <token>`

---

## 9. What's simplified for a college project

- **Forgot Password**: no email service is wired up — it directly verifies the account
  by email and lets you set a new password. A real product would email a reset link/OTP.
- **Financial Health Score**: a simple transparent formula based on expense ratio and
  savings rate (see `dashboardController.js`) — swap in a more sophisticated model if needed.
- **AI Tip of the Day**: rotates through a fixed list by day-of-month. The code is
  structured so you can later swap this for a real Gemini/OpenAI call inside
  `dashboardController.js`.
- **Profile photo upload**: not wired to file storage; the `profile_photo` column exists
  in the DB for when you add this.
