const express = require('express');
const router = express.Router();
const { generateFitnessPlan } = require('../controllers/aiController');

// POST request to generate the plan
router.post('/generate' , generateFitnessPlan);

module.exports = router;