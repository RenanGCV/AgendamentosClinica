<template>
  <div>
    <!-- Header da página -->
    <div class="page-header">
      <div>
        <h1 class="page-title">Meus Agendamentos</h1>
        <p class="page-subtitle text-muted">Acompanhe todas as suas consultas</p>
      </div>
      <RouterLink to="/appointments/new" class="btn btn-primary">
        + Novo Agendamento
      </RouterLink>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="loading-spinner">
      <div class="spinner"></div>
      <span class="text-muted">Carregando agendamentos...</span>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="alert alert-danger">
      <span>⚠️</span>
      <span>{{ error }}</span>
    </div>

    <!-- Estado vazio -->
    <div v-else-if="appointments.length === 0" class="empty-state card">
      <span class="empty-state-icon">📅</span>
      <h3>Nenhum agendamento encontrado</h3>
      <p class="text-muted text-small">Crie seu primeiro agendamento clicando no botão acima.</p>
    </div>

    <!-- Lista de agendamentos -->
    <div v-else class="appointments-grid">
      <div
        v-for="appointment in appointments"
        :key="appointment._id"
        class="card appointment-card"
      >
        <!-- Status badge -->
        <div class="card-top">
          <span :class="['badge', `badge-${appointment.status}`]">
            {{ statusLabel(appointment.status) }}
          </span>
          <span class="appointment-date">{{ formatDate(appointment.date) }} às {{ appointment.time }}</span>
        </div>

        <!-- Dados principais -->
        <h3 class="appointment-title">{{ appointment.patientName }}</h3>
        <p class="appointment-info">
          <span class="info-label">Médico:</span> {{ appointment.doctor }}
        </p>
        <p class="appointment-info">
          <span class="info-label">Especialidade:</span> {{ appointment.specialty }}
        </p>

        <!-- Endereço se disponível -->
        <p v-if="appointment.address?.cidade" class="appointment-info">
          <span class="info-label">📍</span>
          {{ appointment.address.logradouro }}, {{ appointment.address.numero || 'S/N' }} —
          {{ appointment.address.cidade }}/{{ appointment.address.uf }}
        </p>

        <!-- Observações -->
        <p v-if="appointment.notes" class="appointment-notes">{{ appointment.notes }}</p>

        <!-- Ação de cancelar -->
        <div v-if="appointment.status === 'scheduled'" class="card-actions">
          <button
            class="btn btn-danger btn-sm"
            :disabled="cancellingId === appointment._id"
            @click="handleCancel(appointment._id)"
          >
            {{ cancellingId === appointment._id ? 'Cancelando...' : 'Cancelar consulta' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useAppointments } from '../composables/useAppointments'

const { appointments, loading, error, fetchAppointments, cancelAppointment } = useAppointments()
const cancellingId = ref(null)

onMounted(() => {
  fetchAppointments()
})

const statusLabel = (status) => {
  const labels = { scheduled: 'Agendado', completed: 'Concluído', cancelled: 'Cancelado' }
  return labels[status] || status
}

const formatDate = (dateStr) => {
  const [year, month, day] = dateStr.split('-')
  return `${day}/${month}/${year}`
}

const handleCancel = async (id) => {
  if (!confirm('Deseja realmente cancelar este agendamento?')) return
  cancellingId.value = id
  await cancelAppointment(id)
  cancellingId.value = null
}
</script>

<style scoped>
.page-header {
  align-items: flex-start;
  display: flex;
  justify-content: space-between;
  margin-bottom: 2rem;
  gap: 1rem;
  flex-wrap: wrap;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
}

.page-subtitle {
  font-size: 0.875rem;
}

.appointments-grid {
  display: grid;
  gap: 1.25rem;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
}

.appointment-card {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.card-top {
  align-items: center;
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.25rem;
}

.appointment-date {
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  font-weight: 500;
}

.appointment-title {
  font-size: 1.125rem;
  font-weight: 600;
}

.appointment-info {
  color: var(--color-text-muted);
  font-size: 0.875rem;
}

.info-label {
  color: var(--color-text);
  font-weight: 500;
}

.appointment-notes {
  background-color: rgba(255, 255, 255, 0.03);
  border-left: 3px solid var(--color-border);
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  color: var(--color-text-muted);
  font-size: 0.8125rem;
  font-style: italic;
  padding: 0.5rem 0.75rem;
  margin-top: 0.25rem;
}

.card-actions {
  margin-top: 0.75rem;
}
</style>
