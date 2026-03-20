const weatherService = require('../services/weatherService');

// GET /api/weather?city=SaoPaulo&date=2026-03-20
const getForecast = async (req, res, next) => {
    try {
        const { city, date } = req.query;

        if (!city || !date) {
            return res.status(400).json({ message: 'Os parâmetros city e date são obrigatórios.' });
        }

        const forecast = await weatherService.getForecastForDate(city, date);
        res.json({ forecast });
    } catch (error) {
        next(error);
    }
};

module.exports = { getForecast };
