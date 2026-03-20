// Middleware centralizado de tratamento de erros.
// Captura erros passados via next(error) em qualquer parte da aplicação.
const errorHandler = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Erro interno no servidor';

    // Erro de ID inválido do Mongoose (ex: busca por um ID malformado)
    if (err.name === 'CastError') {
        statusCode = 400;
        message = 'Recurso não encontrado. ID inválido.';
    }

    // Erro de campo duplicado (ex: e-mail já cadastrado)
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        statusCode = 409;
        message = `O campo '${field}' já está em uso.`;
    }

    // Erros de validação do Mongoose
    if (err.name === 'ValidationError') {
        statusCode = 422;
        message = Object.values(err.errors)
            .map((e) => e.message)
            .join('; ');
    }

    // Em desenvolvimento, loga o stack trace completo para facilitar o debug
    if (process.env.NODE_ENV === 'development') {
        console.error('❌ Erro:', err.stack);
    }

    res.status(statusCode).json({ message });
};

module.exports = errorHandler;
