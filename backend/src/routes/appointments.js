const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
    create,
    list,
    getById,
    update,
    remove,
} = require('../controllers/AppointmentController');
const { authMiddleware } = require('../middlewares/auth');

const appointmentValidation = [
    body('patientName').trim().notEmpty().withMessage('Nome do paciente é obrigatório'),
    body('doctor').trim().notEmpty().withMessage('Nome do médico é obrigatório'),
    body('specialty').trim().notEmpty().withMessage('Especialidade é obrigatória'),
    body('date')
        .matches(/^\d{4}-\d{2}-\d{2}$/)
        .withMessage('Data deve estar no formato YYYY-MM-DD'),
    body('time')
        .matches(/^\d{2}:\d{2}$/)
        .withMessage('Horário deve estar no formato HH:mm'),
];

// Todas as rotas de agendamento exigem autenticação
router.use(authMiddleware);

router.post('/', appointmentValidation, create);
router.get('/', list);
router.get('/:id', getById);
router.put('/:id', update);
router.delete('/:id', remove);

module.exports = router;
