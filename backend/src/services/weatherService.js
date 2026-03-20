const axios = require('axios');

// Open-Meteo é 100% gratuito e não exige cadastro ou chave de API.
// Docs: https://open-meteo.com/en/docs

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

// Mapeamento dos códigos WMO (World Meteorological Organization) para descrições em português
const WMO_CODES = {
    0: 'céu limpo',
    1: 'predominantemente limpo',
    2: 'parcialmente nublado',
    3: 'nublado',
    45: 'neblina',
    48: 'neblina com geada',
    51: 'garoa leve',
    53: 'garoa moderada',
    55: 'garoa intensa',
    61: 'chuva leve',
    63: 'chuva moderada',
    65: 'chuva forte',
    71: 'neve leve',
    73: 'neve moderada',
    75: 'neve forte',
    80: 'pancadas de chuva leves',
    81: 'pancadas de chuva moderadas',
    82: 'pancadas de chuva violentas',
    85: 'pancadas de neve',
    86: 'pancadas de neve intensas',
    95: 'trovoada',
    96: 'trovoada com granizo leve',
    99: 'trovoada com granizo forte',
};

// Códigos que indicam precipitação/chuva
const RAIN_CODES = new Set([51, 53, 55, 61, 63, 65, 71, 73, 75, 80, 81, 82, 85, 86, 95, 96, 99]);

/**
 * Busca as coordenadas de uma cidade usando a API de Geocoding do Open-Meteo.
 * @param {string} city - Nome da cidade
 * @returns {{ lat: number, lon: number, name: string }}
 */
const geocodeCity = async (city) => {
    const { data } = await axios.get(GEOCODING_URL, {
        params: { name: city, count: 1, language: 'pt', format: 'json' },
        timeout: 6000,
    });

    if (!data.results || data.results.length === 0) {
        const err = new Error(`Cidade '${city}' não encontrada. Verifique o nome e tente novamente.`);
        err.statusCode = 404;
        throw err;
    }

    const result = data.results[0];
    return {
        lat: result.latitude,
        lon: result.longitude,
        name: result.name,
        country: result.country,
        admin1: result.admin1, // Estado/Região
    };
};

/**
 * Verifica a previsão do tempo para uma cidade em uma data específica.
 * Usa Open-Meteo (gratuito, sem API key).
 *
 * @param {string} city - Nome da cidade (ex: "São Paulo")
 * @param {string} date - Data no formato YYYY-MM-DD
 * @returns {object} Dados da previsão com flag willRain
 */
const getForecastForDate = async (city, date) => {
    try {
        // Passo 1: Geocodifica o nome da cidade para obter lat/lon
        const location = await geocodeCity(city);

        // Passo 2: Busca a previsão diária para a data específica
        const { data } = await axios.get(FORECAST_URL, {
            params: {
                latitude: location.lat,
                longitude: location.lon,
                daily: [
                    'weathercode',
                    'precipitation_sum',
                    'temperature_2m_max',
                    'temperature_2m_min',
                    'precipitation_probability_max',
                ].join(','),
                timezone: 'America/Sao_Paulo',
                start_date: date,
                end_date: date,
                forecast_days: 16, // Máximo de 16 dias do Open-Meteo
            },
            timeout: 8000,
        });

        const daily = data.daily;

        if (!daily || !daily.time || daily.time.length === 0) {
            const err = new Error('Data fora do intervalo de previsão (máximo 16 dias a partir de hoje).');
            err.statusCode = 422;
            throw err;
        }

        const weatherCode = daily.weathercode[0];
        const precipSum = daily.precipitation_sum[0];
        const precipProbability = daily.precipitation_probability_max[0];
        const tempMax = daily.temperature_2m_max[0];
        const tempMin = daily.temperature_2m_min[0];

        const willRain = RAIN_CODES.has(weatherCode) || precipSum > 1;
        const description = WMO_CODES[weatherCode] || 'condição desconhecida';

        return {
            city: `${location.name}${location.admin1 ? ', ' + location.admin1 : ''}`,
            date,
            willRain,
            description,
            precipitationMm: precipSum,
            precipitationProbability: precipProbability,
            temperature: {
                max: Math.round(tempMax),
                min: Math.round(tempMin),
                avg: Math.round((tempMax + tempMin) / 2),
            },
            weatherCode,
            source: 'Open-Meteo (gratuito)',
        };
    } catch (error) {
        if (error.statusCode) throw error;

        const err = new Error('Não foi possível obter a previsão do tempo. Tente novamente.');
        err.statusCode = 503;
        throw err;
    }
};

module.exports = { getForecastForDate };
