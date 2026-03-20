const axios = require('axios');

/**
 * Busca o endereço a partir de um CEP utilizando a API gratuita do ViaCEP.
 * @param {string} cep - CEP com 8 dígitos, sem formatação
 * @returns {object} Dados do endereço formatados
 */
const getAddressByCep = async (cep) => {
    try {
        const { data } = await axios.get(`https://viacep.com.br/ws/${cep}/json/`, {
            timeout: 5000, // Evita que o frontend fique esperando indefinidamente
        });

        // A API retorna { erro: true } quando o CEP não é encontrado
        if (data.erro) {
            const error = new Error('CEP não encontrado.');
            error.statusCode = 404;
            throw error;
        }

        return {
            cep: data.cep,
            logradouro: data.logradouro,
            bairro: data.bairro,
            cidade: data.localidade,
            uf: data.uf,
            ibge: data.ibge,
        };
    } catch (error) {
        // Repassa erros de negócio (400, 404) sem mascarar como 500
        if (error.statusCode) throw error;

        const serviceError = new Error('Não foi possível consultar o ViaCEP. Tente novamente.');
        serviceError.statusCode = 503;
        throw serviceError;
    }
};

module.exports = { getAddressByCep };
