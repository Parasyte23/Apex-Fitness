const express = require('express');
const router = express.Router();

// Import our controller logic
const { 
    registerMember, 
    loginMember, 
    getCurrentMember,
    adminLogin,
    getAllMembers, 
    deleteMember, 
    rechargeMember,
    rechargeSelf,
    getRevenueAnalytics
} = require('../controllers/authController');

const { verifyToken , verifyAdmin } = require('../middlewares/authMiddlewares');

// Define the route: POST request to /api/auth/register
router.post('/register' , registerMember);

// NEW Login Route
router.post('/login' , loginMember);

// NEW Admin Login Route
router.post('/admin/login' , adminLogin);

// NEW: Your protected route
// 1st: verifyToken runs. 2nd: getCurrentMember runs.
router.get('/me', verifyToken, getCurrentMember);

// Protected Admin-Only Route (Example)
// Notice how we stack BOTH middlewares! 
// 1. verifyToken checks if it's a valid JWT.
// 2. verifyAdmin checks if the JWT role is 'admin'.
router.delete('/admin/members/:id' , verifyToken , verifyAdmin , (req , res) => {
    res.json({ message : "Admin Successfully Deleted Member." });
});

// GET route for fetching all members
router.get('/members' , getAllMembers);

// The Delete Route. Notice the /:id parameter!
router.delete('/members/:id' , deleteMember);

// The Recharge Route
router.put('/members/:id/recharge' , rechargeMember);

router.put('/recharge-self', verifyToken, rechargeSelf);

// The Analytics Route
router.get('/analytics/revenue' , getRevenueAnalytics)

module.exports = router;