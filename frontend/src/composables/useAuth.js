import { computed, ref } from 'vue'
import { authApi } from '../api/index'

// Inicializa o estado a partir do localStorage ao carregar
const user = ref(JSON.parse(localStorage.getItem('user')) || null)
const token = ref(localStorage.getItem('token') || null)
const loading = ref(false)
const error = ref(null)

export function useAuth() {
    const isAuthenticated = computed(() => !!token.value)
    const isSecretary = computed(() => user.value?.role === 'secretary')

    const setSession = (responseData) => {
        token.value = responseData.token
        user.value = responseData.user
        localStorage.setItem('token', responseData.token)
        localStorage.setItem('user', JSON.stringify(responseData.user))
    }

    const clearSession = () => {
        token.value = null
        user.value = null
        localStorage.removeItem('token')
        localStorage.removeItem('user')
    }

    const register = async (formData) => {
        loading.value = true
        error.value = null
        try {
            const { data } = await authApi.register(formData)
            setSession(data)
            return { success: true }
        } catch (err) {
            error.value = err.response?.data?.message || 'Erro ao criar conta.'
            return { success: false, message: error.value }
        } finally {
            loading.value = false
        }
    }

    const login = async (credentials) => {
        loading.value = true
        error.value = null
        try {
            const { data } = await authApi.login(credentials)
            setSession(data)
            return { success: true }
        } catch (err) {
            error.value = err.response?.data?.message || 'Erro ao fazer login.'
            return { success: false, message: error.value }
        } finally {
            loading.value = false
        }
    }

    const logout = () => {
        clearSession()
    }

    return {
        user,
        token,
        loading,
        error,
        isAuthenticated,
        isSecretary,
        register,
        login,
        logout,
    }
}
