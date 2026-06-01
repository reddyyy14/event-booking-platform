# NeonPass | Premium Event Ticket Booking Platform

A complete, professional-grade Full Stack Event Ticket Booking Platform. Built from scratch with a beautiful dark glassmorphism design, role-based JWT authentication, a transaction-safe tickets reservation system, a visual checkout simulator, and an analytics administration console.

Designed specifically to understand **frontend-backend API lifecycle**, **relational databases**, **secure session validation**, and **local tunneling exposure (ngrok)** before exploring advanced cybersecurity testing and ethical hacking.

---

## 📡 Platform Architecture & Tech Stack

```
   ┌────────────────────────────────────────────────────────┐
   │                  FRONTEND (React.js)                   │
   │               (Hosted on Vercel Cloud)                 │
   └───────────────────────────┬────────────────────────────┘
                               │ (Dynamic Base URL via API Tunnel)
                               ▼
   ┌────────────────────────────────────────────────────────┐
   │                  NGROK SECURE TUNNEL                   │
   │               (Bridges Vercel -> Local)                │
   └───────────────────────────┬────────────────────────────┘
                               │ (Secure Forwarding)
                               ▼
   ┌────────────────────────────────────────────────────────┐
   │                 BACKEND (Node/Express)                 │
   │                (Runs on Local Machine)                 │
   └───────────────────────────┬────────────────────────────┘
                               │
            ┌──────────────────┴──────────────────┐
            ▼ (Connected?)                        ▼ (Fallback)
   ┌─────────────────┐                  ┌──────────────────┐
   │   PostgreSQL    │                  │  Local SQLite    │
   │   (Production)  │                  │  (Instant Demo)  │
   └─────────────────┘                  └──────────────────┘
```

* **Frontend**: React.js + Vite. Designed with custom **Premium Vanilla CSS** (Neon accents, visual glass panels, dynamic concert ticket structures, custom transitions, and keyframe animations).
* **Backend**: Node.js + Express.js REST API with modular routing, input validations, custom error handlers, and JWT security keys.
* **Database Layer**: Dual-driver DB adapter (`backend/db.js`). Uses **PostgreSQL** by default if credentials are provided in `.env`. If not, it **automatically falls back to SQLite** (`database.sqlite`), compiling the Postgres SQL schema dynamically to SQLite syntax. This ensures the platform works 100% out-of-the-box!
* **Network Exposure**: `ngrok` HTTP tunneling to expose localhost port `5000` securely to Vercel's edge servers.

---

## 🚀 Quickstart Guide (Local Development)

To start the platform on your machine, follow these simple steps:

### Prerequisite Checklist
* **Node.js**: Installed (`C:\Program Files\nodejs\node.exe`).
* **Active Workspace**: It is highly recommended to open the parent directory `C:\Users\bscha\.gemini\antigravity\scratch\event-booking-platform` as your active directory in VS Code or your terminal.

---

### Step 1: Fire Up the Backend
1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Start the Express server:
   ```bash
   npm run dev
   ```
   * **What happens**: The console will output:
     ```text
     ⚡ No PostgreSQL credentials found in .env. Using local SQLite database...
     📁 Local SQLite Database Path: ...\backend\database.sqlite
     ✅ SQLite database opened successfully!
     🚀 SQLite schema verified/created successfully!
     🌱 Seeding initial mock events...
     🌱 Successfully seeded 4 default events!
     🚀 Server running on port 5000
     🔗 Local endpoint: http://localhost:5000
     ```

---

### Step 2: Fire Up the Frontend
1. Open a *second* terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Start the Vite React development server:
   ```bash
   npm run dev
   ```
3. Open your browser and navigate to the local server port displayed in the console (usually `http://localhost:5173`).
4. You will see a beautiful dark event directory populated with mock events, search bars, category filters, and an interactive ticket purchase flow!

---

## 📡 How to Set Up ngrok (Bridging to Vercel)

When you deploy your frontend to Vercel, Vercel's servers cannot directly communicate with your computer's `localhost:5000`. You must create a secure public tunnel using `ngrok`.

1. **Download & Install ngrok**:
   If you don't have ngrok installed, download it from [ngrok.com](https://ngrok.com/) or install it via winget:
   ```bash
   winget install ngrok.ngrok
   ```
2. **Authenticate your agent**:
   Register on ngrok and copy your authtoken, then run:
   ```bash
   ngrok config add-authtoken <your-auth-token>
   ```
3. **Expose the backend port**:
   With your backend server running on port `5000`, run this tunnel command:
   ```bash
   ngrok http 5000
   ```
4. **Copy the tunnel URL**:
   ngrok will generate a secure public address like:
   `https://a4b1-122-161-12-89.ngrok-free.app`
5. **Connect the Frontend**:
   * Open the React web application in your browser.
   * Look at the **API Status indicator** in the top right corner of the navigation bar.
   * Click on the indicator to open the **📡 Connection Manager**.
   * Enter your secure public ngrok URL and click **Save Connection**.
   * **Presto!** Your React app will instantly start routing all auth, booking, and event calls securely through the ngrok tunnel to your local machine!

---

## 💎 How to Deploy the Frontend to Vercel

Vercel provides blazing-fast edge hosting for React projects.

1. **Install Vercel CLI**:
   ```bash
   npm install -g vercel
   ```
2. **Login to Vercel**:
   ```bash
   vercel login
   ```
3. **Trigger Deployment**:
   Open a terminal in the `frontend` folder and run:
   ```bash
   vercel
   ```
4. **Configure Settings**:
   * *Set up and deploy "./frontend"?* **Yes**
   * *Which scope?* (Select your personal account)
   * *Link to existing project?* **No**
   * *What's your project's name?* **neonpass-booking**
   * *In which directory is your code located?* **./**
   * *Want to override settings?* **No**
5. **Production Deploy**:
   Once the preview builds successfully, push it to production:
   ```bash
   vercel --prod
   ```
6. **All Set!** Vercel will give you a live production URL (e.g. `https://neonpass-booking.vercel.app`). Open this URL in any device, open the Connection Manager, paste your ngrok backend URL, and you can test booking tickets live!

---

## 🛠️ Testing the Platform Roles

To make testing the application extremely simple, we built toggles right into the Sign-Up card:

1. **Customer Role**:
   * Go to **Sign Up**, type a name and email, leave the admin checkbox **unchecked**, and register.
   * Browse events, click **Get Tickets**, choose standard/VIP, fill out the simulated credit card, and complete the order.
   * Go to **My Bookings** to see your issued concert tickets complete with dashed ticket structures and custom SVG QR Codes! You can also cancel tickets here to test inventory refunding.

2. **Organizer/Admin Role**:
   * Go to **Sign Up**, enter a name and email, and **check** the `"Register as Event Administrator/Organizer 👑"` checkbox.
   * Your navigation bar will automatically load the **Admin Panel**!
   * Under **Admin Panel**, review real-time gross revenue, total tickets sold, and total users.
   * Go to **Manage Events** to perform CRUD actions (create new events using visual Unsplash presets, edit existing times/prices/tickets, or delete events).
   * Check **Sales Summary** to review real-time event booking capacities and check the **Transactions Ledger** to inspect the audit trail of all orders.
