<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Painel Administrativo</h1>
        <p class="page-subtitle text-muted">Todos os agendamentos da clínica</p>
      </div>
      <div class="stats-row">
        <div class="stat-badge">
          <span class="stat-value">{{ totalScheduled }}</span>
          <span class="stat-label">Agendados</span>
        </div>
        <div class="stat-badge stat-badge--success">
          <span class="stat-value">{{ totalCompleted }}</span>
          <span class="stat-label">Concluídos</span>
        </div>
        <div class="stat-badge stat-badge--danger">
          <span class="stat-value">{{ totalCancelled }}</span>
          <span class="stat-label">Cancelados</span>
        </div>
      </div>
    </div>

    <!-- Filtros -->
    <div class="card filters-card">
      <div class="filters-row">
        <div class="form-group" style="margin: 0; flex: 1">
          <label class="form-label" for="filterDate">Filtrar por data</label>
          <input id="filterDate" v-model="filters.date" class="form-input" type="date" @change="applyFilters" />
        </div>
        <div class="form-group" style="margin: 0; flex: 1">
          <label class="form-label" for="filterStatus">Status</label>
          <select id="filterStatus" v-model="filters.status" class="form-select" @change="applyFilters">
            <option value="">Todos</option>
            <option value="scheduled">Agendado</option>
            <option value="completed">Concluído</option>
            <option value="cancelled">Cancelado</option>
          </select>
        </div>
        <button class="btn btn-secondary btn-sm clear-btn" @click="clearFilters">
          Limpar filtros
        </button>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="loading-spinner">
      <div class="spinner"></div>
      <span class="text-muted">Carregando...</span>
    </div>

    <!-- Tabela de agendamentos -->
    <div v-else-if="appointments.length > 0" class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Paciente</th>
            <th>Médico / Especialidade</th>
            <th>Data e Hora</th>
            <th>Cidade</th>
            <th>Usuário</th>
            <th>Status</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="appt in filteredAppointments" :key="appt._id">
            <td>
              <span class="patient-name">{{ appt.patientName }}</span>
            </td>
            <td>
              <span>{{ appt.doctor }}</span>
              <br />
              <span class="text-muted text-small">{{ appt.specialty }}</span>
            </td>
            <td>
              <span class="date-cell">{{ formatDate(appt.date) }}</span>
              <br />
              <span class="text-muted text-small">{{ appt.time }}</span>
            </td>
            <td>{{ appt.address?.cidade || '—' }}</td>
            <td>
              <span v-if="appt.user" class="text-small">{{ appt.user.name }}</span>
              <span v-else class="text-muted text-small">—</span>
            </td>
            <td>
              <span :class="['badge', `badge-${appt.status}`]">
                {{ statusLabel(appt.status) }}
              </span>
            </td>
            <td>
              <div class="action-btns">
                <button
                  v-if="appt.status === 'scheduled'"
                  class="btn btn-sm"
                  style="background: rgba(5,150,105,0.15); border: 1px solid rgba(5,150,105,0.3); color: #6ee7b7;"
                  @click="markCompleted(appt._id)"
                >
                  ✓ Concluir
                </button>
                <button
                  v-if="appt.status === 'scheduled'"
                  class="btn btn-danger btn-sm"
                  @click="handleCancel(appt._id)"
                >
                  Cancelar
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Estado vazio -->
    <div v-else class="empty-state card">
      <span class="empty-state-icon">🗓️</span>
      <h3>Nenhum agendamento encontrado</h3>
      <p class="text-muted text-small">Tente alterar os filtros acima.</p>
    </div>

    <!-- Paginação -->
    <div v-if="pagination && pagination.totalPages > 1" class="pagination">
      <button
        class="btn btn-secondary btn-sm"
        :disabled="pagination.page === 1"
        @click="changePage(pagination.page - 1)"
      >
        ← Anterior
      </button>
      <span class="pagination-info text-muted text-small">
        Página {{ pagination.page }} de {{ pagination.totalPages }}
      </span>
      <button
        class="btn btn-secondary btn-sm"
        :disabled="pagination.page === pagination.totalPages"
        @click="changePage(pagination.page + 1)"
      >
        Próxima →
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useAppointments } from '../composables/useAppointments'

const { appointments, pagination, loading, fetchAppointments, cancelAppointment, updateAppointment } = useAppointments()

const filters = ref({ date: '', status: '' })
const currentPage = ref(1)

onMounted(() => {
  loadAppointments()
})

const loadAppointments = (page = 1) => {
  currentPage.value = page
  fetchAppointments({ page, limit: 15 })
}

// Filtragem local (complementa os filtros de API)
const filteredAppointments = computed(() => {
  return appointments.value.filter((a) => {
    if (filters.value.date && a.date !== filters.value.date) return false
    if (filters.value.status && a.status !== filters.value.status) return false
    return true
  })
})

const totalScheduled = computed(() => appointments.value.filter((a) => a.status === 'scheduled').length)
const totalCompleted = computed(() => appointments.value.filter((a) => a.status === 'completed').length)
const totalCancelled = computed(() => appointments.value.filter((a) => a.status === 'cancelled').length)

const applyFilters = () => {
  // O filtro por data também pode ser passado ao backend
  loadAppointments()
}

const clearFilters = () => {
  filters.value = { date: '', status: '' }
  loadAppointments()
}

const changePage = (page) => {
  loadAppointments(page)
}

const markCompleted = async (id) => {
  await updateAppointment(id, { status: 'completed' })
  loadAppointments(currentPage.value)
}

const handleCancel = async (id) => {
  if (!confirm('Confirmar cancelamento deste agendamento?')) return
  await cancelAppointment(id)
}

const statusLabel = (status) => {
  const labels = { scheduled: 'Agendado', completed: 'Concluído', cancelled: 'Cancelado' }
  return labels[status] || status
}

const formatDate = (dateStr) => {
  if (!dateStr) return '—'
  const [year, month, day] = dateStr.split('-')
  return `${day}/${month}/${year}`
}
</script>

<style scoped>
.page-header {
  align-items: flex-start;
  display: flex;
  justify-content: space-between;
  margin-bottom: 1.5rem;
  gap: 1rem;
  flex-wrap: wrap;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
}

.stats-row {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.stat-badge {
  align-items: center;
  background: rgba(37, 99, 235, 0.12);
  border: 1px solid rgba(37, 99, 235, 0.25);
  border-radius: var(--radius-md);
  display: flex;
  flex-direction: column;
  min-width: 80px;
  padding: 0.625rem 1rem;
  text-align: center;
}

.stat-badge--success {
  background: rgba(5, 150, 105, 0.12);
  border-color: rgba(5, 150, 105, 0.25);
}

.stat-badge--danger {
  background: rgba(220, 38, 38, 0.12);
  border-color: rgba(220, 38, 38, 0.25);
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 700;
}

.stat-label {
  color: var(--color-text-muted);
  font-size: 0.75rem;
}

.filters-card {
  margin-bottom: 1.25rem;
}

.filters-row {
  align-items: flex-end;
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.clear-btn {
  flex-shrink: 0;
  align-self: flex-end;
  margin-bottom: 0;
}

.patient-name {
  font-weight: 600;
}

.date-cell {
  font-weight: 500;
}

.action-btns {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.pagination {
  align-items: center;
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-top: 1.5rem;
}

.pagination-info {
  min-width: 120px;
  text-align: center;
}
</style>
