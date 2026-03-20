const express = require('express');
const router = express.Router();
const { getByCep } = require('../controllers/AddressController');
const { authMiddleware } = require('../middlewares/auth');

// Protegida: apenas usuários autenticados podem buscar endereço
router.get('/:cep', authMiddleware, getByCep);

module.exports = router;
