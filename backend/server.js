const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./src/config/db');
const errorHandler = require('./src/middlewares/errorHandler');

// Carrega as variáveis de ambiente antes de qualquer coisa
dotenv.config();

const app = express();

// Conecta ao banco de dados
connectDB();

// Middlewares globais
app.use(cors());
app.use(express.json());

// Rotas da aplicação
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/appointments', require('./src/routes/appointments'));
app.use('/api/address', require('./src/routes/address'));
app.use('/api/weather', require('./src/routes/weather'));

// Rota de health check — útil para monitorar se a API está no ar
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Middleware de tratamento de erros (sempre por último)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT} [${process.env.NODE_ENV}]`);
});

module.exports = app;
