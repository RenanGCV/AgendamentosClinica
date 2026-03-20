const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { register, login, getMe } = require('../controllers/AuthController');
const { authMiddleware } = require('../middlewares/auth');

const registerValidation = [
    body('name').trim().notEmpty().withMessage('Nome é obrigatório'),
    body('email').isEmail().withMessage('E-mail inválido').normalizeEmail(),
    body('password')
        .isLength({ min: 6 })
        .withMessage('A senha deve ter pelo menos 6 caracteres'),
    body('role')
        .optional()
        .isIn(['patient', 'secretary'])
        .withMessage("Role inválido. Use 'patient' ou 'secretary'"),
];

const loginValidation = [
    body('email').isEmail().withMessage('E-mail inválido').normalizeEmail(),
    body('password').notEmpty().withMessage('Senha é obrigatória'),
];

router.post('/register', registerValidation, register);
router.post('/login', loginValidation, login);
router.get('/me', authMiddleware, getMe);

module.exports = router;
