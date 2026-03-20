import { ref } from 'vue'
import { addressApi } from '../api/index'

export function useAddress() {
    const address = ref(null)
    const loading = ref(false)
    const error = ref(null)

    const searchByCep = async (cep) => {
        const clean = cep.replace(/\D/g, '')
        if (clean.length !== 8) {
            error.value = 'Digite um CEP com 8 dígitos.'
            return null
        }

        loading.value = true
        error.value = null
        try {
            const { data } = await addressApi.getByCep(clean)
            address.value = data.address
            return data.address
        } catch (err) {
            error.value = err.response?.data?.message || 'CEP não encontrado.'
            address.value = null
            return null
        } finally {
            loading.value = false
        }
    }

    const clearAddress = () => {
        address.value = null
        error.value = null
    }

    return { address, loading, error, searchByCep, clearAddress }
}
