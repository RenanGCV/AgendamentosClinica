import { ref } from 'vue'
import { appointmentsApi } from '../api/index'

export function useAppointments() {
    const appointments = ref([])
    const pagination = ref(null)
    const loading = ref(false)
    const error = ref(null)

    const fetchAppointments = async (params = {}) => {
        loading.value = true
        error.value = null
        try {
            const { data } = await appointmentsApi.list(params)
            appointments.value = data.appointments
            pagination.value = data.pagination
        } catch (err) {
            error.value = err.response?.data?.message || 'Erro ao carregar agendamentos.'
        } finally {
            loading.value = false
        }
    }

    const createAppointment = async (appointmentData) => {
        loading.value = true
        error.value = null
        try {
            const { data } = await appointmentsApi.create(appointmentData)
            return { success: true, appointment: data.appointment }
        } catch (err) {
            const message = err.response?.data?.message || 'Erro ao criar agendamento.'
            error.value = message
            return { success: false, message }
        } finally {
            loading.value = false
        }
    }

    const cancelAppointment = async (id) => {
        try {
            const { data } = await appointmentsApi.remove(id)
            // Atualiza o status localmente sem precisar recarregar tudo
            const idx = appointments.value.findIndex((a) => a._id === id)
            if (idx !== -1) {
                appointments.value[idx] = data.appointment
            }
            return { success: true }
        } catch (err) {
            return { success: false, message: err.response?.data?.message || 'Erro ao cancelar.' }
        }
    }

    const updateAppointment = async (id, appointmentData) => {
        loading.value = true
        error.value = null
        try {
            const { data } = await appointmentsApi.update(id, appointmentData)
            return { success: true, appointment: data.appointment }
        } catch (err) {
            const message = err.response?.data?.message || 'Erro ao atualizar agendamento.'
            error.value = message
            return { success: false, message }
        } finally {
            loading.value = false
        }
    }

    return {
        appointments,
        pagination,
        loading,
        error,
        fetchAppointments,
        createAppointment,
        cancelAppointment,
        updateAppointment,
    }
}
