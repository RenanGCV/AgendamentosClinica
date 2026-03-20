import { ref } from 'vue'
import { weatherApi } from '../api/index'

export function useWeather() {
    const forecast = ref(null)
    const loading = ref(false)
    const error = ref(null)

    const checkForecast = async (city, date) => {
        if (!city || !date) return null

        loading.value = true
        error.value = null
        forecast.value = null

        try {
            const { data } = await weatherApi.getForecast(city, date)
            forecast.value = data.forecast
            return data.forecast
        } catch (err) {
            // Erros de previsão não bloqueiam o agendamento, apenas informam
            error.value = err.response?.data?.message || 'Previsão do tempo indisponível.'
            return null
        } finally {
            loading.value = false
        }
    }

    const clearForecast = () => {
        forecast.value = null
        error.value = null
    }

    return { forecast, loading, error, checkForecast, clearForecast }
}
