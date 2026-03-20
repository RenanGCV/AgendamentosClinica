import http from './http'

// Funções de autenticação
export const authApi = {
    register: (data) => http.post('/auth/register', data),
    login: (data) => http.post('/auth/login', data),
    getMe: () => http.get('/auth/me'),
}

// Funções de agendamento
export const appointmentsApi = {
    create: (data) => http.post('/appointments', data),
    list: (params) => http.get('/appointments', { params }),
    getById: (id) => http.get(`/appointments/${id}`),
    update: (id, data) => http.put(`/appointments/${id}`, data),
    remove: (id) => http.delete(`/appointments/${id}`),
}

// Endereço via CEP
export const addressApi = {
    getByCep: (cep) => http.get(`/address/${cep}`),
}

// Previsão do tempo
export const weatherApi = {
    getForecast: (city, date) => http.get('/weather', { params: { city, date } }),
}
