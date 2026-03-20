const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'O nome é obrigatório'],
            trim: true,
            minlength: [2, 'O nome deve ter pelo menos 2 caracteres'],
        },
        email: {
            type: String,
            required: [true, 'O e-mail é obrigatório'],
            unique: true,
            lowercase: true,
            trim: true,
            match: [/^\S+@\S+\.\S+$/, 'Formato de e-mail inválido'],
        },
        password: {
            type: String,
            required: [true, 'A senha é obrigatória'],
            minlength: [6, 'A senha deve ter pelo menos 6 caracteres'],
            // Nunca retorna a senha nas queries por padrão
            select: false,
        },
        role: {
            type: String,
            enum: ['patient', 'secretary'],
            default: 'patient',
        },
    },
    {
        timestamps: true,
    }
);

// Hook executado antes de salvar — realiza o hash da senha automaticamente
userSchema.pre('save', async function (next) {
    // Só faz o hash se a senha foi modificada (evita re-hash em updates de outros campos)
    if (!this.isModified('password')) return next();

    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

// Método de instância para comparar senha no login
userSchema.methods.comparePassword = async function (candidatePassword) {
    return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
