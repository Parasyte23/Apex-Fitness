const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // Allows frontend to communicate with backend
app.use(express.json()); // Allows Express to parse JSON data in the body of request

// 1. To Secure From XSS
app.use(helmet());

// 2. Custom NoSQL Injection Shield
app.use((req, res, next) => {
    const sanitize = (obj) => {
        if (typeof obj !== 'object' || obj === null) return;
        
        Object.keys(obj).forEach((key) => {
            // If the key contains a forbidden MongoDB operator ($ or .)
            if (key.includes('$') || key.includes('.')) {
                delete obj[key]; // Strip it out completely
            } else if (typeof obj[key] === 'object') {
                sanitize(obj[key]); // Check nested objects
            }
        });
    };
    
    // We only need to sanitize req.body because all our 
    // login and AI payloads are sent as POST requests!
    if (req.body) sanitize(req.body);
    
    next();
});

// 3. Block Brute Force Approach With Python Script
const limiter = rateLimit({
    windowMs : 15 * 60 * 1000 , // 15 Minutes
    max : 100 , // Limiting each IP to 100 requests per window
    message : "Too Many Requests From This IP , Please Try Again Later."
});

app.use('/api' , limiter);

// --- ADD ROUTE SETUP ---
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth' , authRoutes);
const aiRoutes = require('./routes/aiRoutes');
app.use('/api/ai', aiRoutes);
// const paymentRoutes = require('./routes/paymentRoutes');
// app.use('/api/payment' , paymentRoutes);

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected Successfully!"))
    .catch((err) => console.error("MongoDB Connection Failed : " , err));

// A simple test route
// app.get('/api/status', (req, res) => {
//     res.json({ message: "Apex Fitness Backend is Live!" });
// });

// Start the server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});