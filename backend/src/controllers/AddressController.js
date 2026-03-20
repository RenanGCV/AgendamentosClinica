const viaCepService = require('../services/viaCepService');

// GET /api/address/:cep
const getByCep = async (req, res, next) => {
    try {
        const { cep } = req.params;

        // Remove caracteres não numéricos (ex: traços enviados pelo frontend)
        const cleanCep = cep.replace(/\D/g, '');

        if (cleanCep.length !== 8) {
            return res.status(400).json({ message: 'CEP deve conter 8 dígitos.' });
        }

        const address = await viaCepService.getAddressByCep(cleanCep);
        res.json({ address });
    } catch (error) {
        next(error);
    }
};

module.exports = { getByCep };
