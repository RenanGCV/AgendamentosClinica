const express = require('express');
const router = express.Router();
const { getForecast } = require('../controllers/WeatherController');
const { authMiddleware } = require('../middlewares/auth');

router.get('/', authMiddleware, getForecast);

module.exports = router;
