const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        patientName: {
            type: String,
            required: [true, 'O nome do paciente é obrigatório'],
            trim: true,
        },
        doctor: {
            type: String,
            required: [true, 'O nome do médico é obrigatório'],
            trim: true,
        },
        specialty: {
            type: String,
            required: [true, 'A especialidade é obrigatória'],
            trim: true,
        },
        date: {
            type: String, // Formato: 'YYYY-MM-DD' — facilita comparações sem timezone issues
            required: [true, 'A data é obrigatória'],
        },
        time: {
            type: String, // Formato: 'HH:mm'
            required: [true, 'O horário é obrigatório'],
        },
        address: {
            cep: { type: String },
            logradouro: { type: String },
            bairro: { type: String },
            cidade: { type: String },
            uf: { type: String },
            numero: { type: String },
            complemento: { type: String },
        },
        notes: {
            type: String,
            maxlength: [500, 'As observações não podem exceder 500 caracteres'],
            default: '',
        },
        status: {
            type: String,
            enum: ['scheduled', 'completed', 'cancelled'],
            default: 'scheduled',
        },
    },
    {
        timestamps: true,
    }
);

// Índice composto para detectar conflitos de horário rapidamente
appointmentSchema.index({ date: 1, time: 1 });

// Índice para listagem eficiente por usuário
appointmentSchema.index({ user: 1, date: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
