const { validationResult } = require('express-validator');
const Appointment = require('../models/Appointment');

// POST /api/appointments
const create = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(422).json({ errors: errors.array() });
        }

        const { patientName, doctor, specialty, date, time, address, notes } = req.body;

        // Verifica se já existe um agendamento no mesmo horário e data
        const conflict = await Appointment.findOne({ date, time, status: { $ne: 'cancelled' } });
        if (conflict) {
            return res.status(409).json({
                message: `Já existe um agendamento para ${date} às ${time}. Por favor, escolha outro horário.`,
            });
        }

        const appointment = await Appointment.create({
            user: req.user._id,
            patientName,
            doctor,
            specialty,
            date,
            time,
            address,
            notes,
        });

        res.status(201).json({ appointment });
    } catch (error) {
        next(error);
    }
};

// GET /api/appointments
const list = async (req, res, next) => {
    try {
        const { date, userId, page = 1, limit = 10 } = req.query;

        let filter = {};

        // Secretários veem todos os agendamentos; pacientes só os seus
        if (req.user.role === 'patient') {
            filter.user = req.user._id;
        }

        // Filtros opcionais (disponíveis para secretários)
        if (date) filter.date = date;
        if (userId && req.user.role === 'secretary') filter.user = userId;

        const skip = (Number(page) - 1) * Number(limit);

        const [appointments, total] = await Promise.all([
            Appointment.find(filter)
                .sort({ date: 1, time: 1 })
                .skip(skip)
                .limit(Number(limit))
                .populate('user', 'name email'),
            Appointment.countDocuments(filter),
        ]);

        res.json({
            appointments,
            pagination: {
                total,
                page: Number(page),
                limit: Number(limit),
                totalPages: Math.ceil(total / Number(limit)),
            },
        });
    } catch (error) {
        next(error);
    }
};

// GET /api/appointments/:id
const getById = async (req, res, next) => {
    try {
        const appointment = await Appointment.findById(req.params.id).populate('user', 'name email');

        if (!appointment) {
            return res.status(404).json({ message: 'Agendamento não encontrado.' });
        }

        // Pacientes só podem ver seus próprios agendamentos
        if (
            req.user.role === 'patient' &&
            appointment.user._id.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({ message: 'Acesso negado.' });
        }

        res.json({ appointment });
    } catch (error) {
        next(error);
    }
};

// PUT /api/appointments/:id
const update = async (req, res, next) => {
    try {
        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({ message: 'Agendamento não encontrado.' });
        }

        // Somente o dono do agendamento ou um secretário pode alterar
        const isOwner = appointment.user.toString() === req.user._id.toString();
        if (!isOwner && req.user.role !== 'secretary') {
            return res.status(403).json({ message: 'Acesso negado.' });
        }

        const { patientName, doctor, specialty, date, time, address, notes, status } = req.body;

        // Se mudou o horário, verifica conflito novamente
        if (date && time && (date !== appointment.date || time !== appointment.time)) {
            const conflict = await Appointment.findOne({
                date,
                time,
                status: { $ne: 'cancelled' },
                _id: { $ne: appointment._id },
            });

            if (conflict) {
                return res.status(409).json({
                    message: `Já existe um agendamento para ${date} às ${time}.`,
                });
            }
        }

        const updated = await Appointment.findByIdAndUpdate(
            req.params.id,
            { patientName, doctor, specialty, date, time, address, notes, status },
            { new: true, runValidators: true }
        );

        res.json({ appointment: updated });
    } catch (error) {
        next(error);
    }
};

// DELETE /api/appointments/:id
const remove = async (req, res, next) => {
    try {
        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({ message: 'Agendamento não encontrado.' });
        }

        const isOwner = appointment.user.toString() === req.user._id.toString();
        if (!isOwner && req.user.role !== 'secretary') {
            return res.status(403).json({ message: 'Acesso negado.' });
        }

        // Cancela ao invés de deletar — preserva o histórico
        appointment.status = 'cancelled';
        await appointment.save();

        res.json({ message: 'Agendamento cancelado com sucesso.', appointment });
    } catch (error) {
        next(error);
    }
};

module.exports = { create, list, getById, update, remove };
