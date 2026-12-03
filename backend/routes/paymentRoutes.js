const express = require('express');
const router = express.Router();
const { createOrder } = require('../controllers/paymentController');

// POST request to generate the Razorpay Order
router.post('/create-order' , createOrder);

module.exports = router;