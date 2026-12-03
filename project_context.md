# Project Context: Apex Fitness Studio (MERN Stack Migration)

## 📌 Project Overview
We are migrating a complex, static frontend gym portal into a full MERN stack (MongoDB, Express, React/Vanilla JS, Node.js) application. The application features a 3D flippable digital ID card, a barcode-based turnstile entry simulator, an AI fitness planner (Ollama integration), and admin revenue tracking.

## 🛠️ Tech Stack
*   **Frontend:** HTML5, CSS3 (Advanced animations/Glassmorphism), Vanilla JavaScript (ES6 Modules)
*   **Backend:** Node.js, Express.js
*   **Database:** MongoDB Atlas (Cloud), Mongoose ORM
*   **Security/Auth:** bcryptjs (JWT pending)

---

## 📂 Current Directory Structure
We successfully separated the monolithic frontend logic from the backend server.

```text
apex-fitness-portal/
│
├── /backend
│   ├── /controllers
│   │   └── authController.js    # Logic for registerMember (bcrypt hashing)
│   ├── /models
│   │   ├── Member.js            # Mongoose schema (name, email, planTier, expiryDate)
│   │   └── Transaction.js       # Mongoose schema (memberId ref, amount, gatewayId)
│   ├── /routes
│   │   └── authRoutes.js        # POST /api/auth/register
│   ├── .env                     # Contains PORT and MONGO_URI
│   ├── package.json             # express, mongoose, cors, dotenv, bcryptjs
│   └── server.js                # Express entry point (Port 5000), MongoDB connected
│
└── /frontend
    ├── /assets                  # Images and icons
    ├── /css
    │   └── style.css            # Master stylesheet (Light/Dark mode included)
    ├── /js
    │   ├── /core
    │   │   ├── state.js         # Temporarily holds mock DB arrays and shared state
    │   │   └── utils.js         # Pure functions (escapeHTML, showToast, playGateSound)
    │   ├── /components
    │   │   ├── ui.js            # Modals, Theme toggles, Accordions
    │   │   ├── idCard.js        # 3D flippable card and turnstile logic
    │   │   ├── auth.js          # Login/Logout mock handlers
    │   │   └── aiChat.js        # Ollama API fetch logic
    │   ├── /pages
    │   │   └── admin.js         # Admin dashboard tables and filters
    │   └── main.js              # ES6 Module entry point
    └── index.html               # Main UI, script type="module" linked to main.js
```

---

## ✅ Completed Milestones
1.  **Frontend Modularization:** Successfully refactored an 800-line monolithic `app.js` into ES6 modules. Fixed all `404` and scope errors by attaching specific UI triggers (like `openModal`, `flipIdCard`) to the global `window` object.
2.  **Backend Initialization:** Created the Express server, configured `cors` and `dotenv`, and established a successful connection to MongoDB Atlas.
3.  **Database Schemas:** Designed the `Member` schema (replacing static "days remaining" with dynamic `subscriptionExpiryDate`) and the `Transaction` schema (using `ObjectId` references).
4.  **Auth Controller Drafted:** Wrote the `registerMember` controller using `bcryptjs` to hash passwords and save the document to MongoDB.

---

## 🚀 Immediate Next Steps
The backend is running on `http://localhost:5000` and MongoDB is connected. The next tasks to execute are:

1.  **API Route Testing:** Use Postman or Thunder Client to send a `POST` request to `/api/auth/register` to ensure the Mongoose model successfully saves a new hashed user to the Atlas database.
2.  **Frontend-to-Backend Connection:** Update `js/components/auth.js`. Replace the mock registration logic with a JavaScript `fetch()` call that sends the user's form data to our new Express `/register` endpoint.
3.  **Login & JWT:** Create the `/api/auth/login` route in the backend, compare hashed passwords, and generate a JSON Web Token (JWT) for secure session management.
4.  **Migrate Mock Data:** Delete the hardcoded `membersDatabase` from `state.js` and fetch real member data from MongoDB for the Admin Dashboard.