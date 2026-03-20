const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authMiddleware = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Acesso negado. Token não fornecido.' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Busca o usuário para garantir que ele ainda existe no banco
        const user = await User.findById(decoded.id).select('-password');
        if (!user) {
            return res.status(401).json({ message: 'Usuário não encontrado. Token inválido.' });
        }

        req.user = user;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Sessão expirada. Faça login novamente.' });
        }
        return res.status(401).json({ message: 'Token inválido.' });
    }
};

// Middleware de autorização por role — uso: authorize('secretary')
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                message: `Acesso negado. Perfil '${req.user.role}' não tem permissão para esta ação.`,
            });
        }
        next();
    };
};

module.exports = { authMiddleware, authorize };
