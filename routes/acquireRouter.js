// acquire/routes/acquireRouter.js

const express = require('express');
const router = express.Router();
const acquireController = require('../controllers/acquireController');

// Mapea POST /data
router.post('/data', acquireController.acquireData); 

// Mapea GET /health
router.get('/health', acquireController.getHealth);

module.exports = router;