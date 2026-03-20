<template>
  <div>
    <div class="page-header">
      <div>
        <h1 class="page-title">Novo Agendamento</h1>
        <p class="page-subtitle text-muted">Preencha os dados para agendar uma consulta</p>
      </div>
    </div>

    <!-- Alerta de sucesso -->
    <div v-if="successMessage" class="alert alert-success">
      <span>✅</span>
      <span>{{ successMessage }}</span>
    </div>

    <!-- Alerta de erro -->
    <div v-if="formError" class="alert alert-danger">
      <span>⚠️</span>
      <span>{{ formError }}</span>
    </div>

    <!-- Alerta de chuva -->
    <Transition name="fade">
      <div v-if="forecast?.willRain" class="alert alert-warning">
        <span>🌧️</span>
        <div>
          <strong>Atenção: previsão de chuva!</strong>
          <p class="text-small mt-1">
            Para {{ forecast.city }} no dia selecionado há previsão de
            {{ forecast.description }} ({{ forecast.temperature }}°C). Considere levar um guarda-chuva!
          </p>
        </div>
      </div>
    </Transition>

    <!-- Formulário principal -->
    <form class="appointment-form" @submit.prevent="handleSubmit" novalidate>
      <div class="form-section card">
        <h2 class="section-title">Dados do Paciente e Consulta</h2>

        <div class="grid-2">
          <div class="form-group">
            <label class="form-label" for="patientName">Nome do paciente *</label>
            <input id="patientName" v-model="form.patientName" class="form-input" type="text" placeholder="Nome completo" required />
          </div>
          <div class="form-group">
            <label class="form-label" for="specialty">Especialidade *</label>
            <select id="specialty" v-model="form.specialty" class="form-select">
              <option value="">Selecione...</option>
              <option v-for="s in specialties" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="doctor">Nome do médico *</label>
          <input id="doctor" v-model="form.doctor" class="form-input" type="text" placeholder="Dr(a). Nome do Médico" required />
        </div>

        <div class="grid-2">
          <div class="form-group">
            <label class="form-label" for="date">Data da consulta *</label>
            <input
              id="date"
              v-model="form.date"
              class="form-input"
              type="date"
              :min="today"
              @change="onDateOrCityChange"
              required
            />
          </div>
          <div class="form-group">
            <label class="form-label" for="time">Horário *</label>
            <input id="time" v-model="form.time" class="form-input" type="time" required />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="notes">Observações</label>
          <textarea id="notes" v-model="form.notes" class="form-textarea" placeholder="Sintomas, alergias, plano de saúde..."></textarea>
        </div>
      </div>

      <!-- Seção de Endereço -->
      <div class="form-section card">
        <h2 class="section-title">Endereço da Clínica</h2>

        <div class="cep-row">
          <div class="form-group" style="flex: 1">
            <label class="form-label" for="cep">CEP</label>
            <input
              id="cep"
              v-model="form.address.cep"
              class="form-input"
              type="text"
              placeholder="00000-000"
              maxlength="9"
              @blur="onCepBlur"
            />
          </div>
          <button
            type="button"
            class="btn btn-secondary btn-sm cep-btn"
            :disabled="addressLoading"
            @click="onCepBlur"
          >
            {{ addressLoading ? 'Buscando...' : 'Buscar CEP' }}
          </button>
        </div>

        <div v-if="addressError" class="alert alert-danger" style="margin-bottom: 1rem">
          <span>⚠️</span>
          <span>{{ addressError }}</span>
        </div>

        <div class="grid-2">
          <div class="form-group" style="grid-column: 1 / -1">
            <label class="form-label" for="logradouro">Logradouro</label>
            <input id="logradouro" v-model="form.address.logradouro" class="form-input" type="text" placeholder="Rua, Avenida..." />
          </div>

          <div class="form-group">
            <label class="form-label" for="numero">Número</label>
            <input id="numero" v-model="form.address.numero" class="form-input" type="text" placeholder="123" />
          </div>

          <div class="form-group">
            <label class="form-label" for="complemento">Complemento</label>
            <input id="complemento" v-model="form.address.complemento" class="form-input" type="text" placeholder="Sala 201, Bloco B..." />
          </div>

          <div class="form-group">
            <label class="form-label" for="bairro">Bairro</label>
            <input id="bairro" v-model="form.address.bairro" class="form-input" type="text" placeholder="Centro" />
          </div>

          <div class="form-group">
            <label class="form-label" for="cidade">Cidade</label>
            <input
              id="cidade"
              v-model="form.address.cidade"
              class="form-input"
              type="text"
              placeholder="São Paulo"
              @change="onDateOrCityChange"
            />
          </div>

          <div class="form-group">
            <label class="form-label" for="uf">Estado</label>
            <input id="uf" v-model="form.address.uf" class="form-input" type="text" placeholder="SP" maxlength="2" />
          </div>
        </div>
      </div>

      <!-- Preview do clima -->
      <div v-if="weatherLoading" class="weather-loading text-muted text-small">
        🌤️ Verificando previsão do tempo...
      </div>
      <div v-if="forecast && !forecast.willRain && !weatherLoading" class="alert alert-success">
        <span>☀️</span>
        <span>
          Boa notícia! Sem previsão de chuva em {{ forecast.city }} para essa data.
          Temperatura: {{ forecast.temperature }}°C.
        </span>
      </div>

      <!-- Botões -->
      <div class="form-actions">
        <RouterLink to="/dashboard" class="btn btn-secondary">Cancelar</RouterLink>
        <button type="submit" class="btn btn-primary" :disabled="loading">
          <span v-if="loading">Agendando...</span>
          <span v-else>Confirmar Agendamento</span>
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAddress } from '../composables/useAddress'
import { useAppointments } from '../composables/useAppointments'
import { useWeather } from '../composables/useWeather'

const router = useRouter()
const { createAppointment, loading } = useAppointments()
const { searchByCep, loading: addressLoading, error: addressError } = useAddress()
const { forecast, loading: weatherLoading, checkForecast } = useWeather()

const today = new Date().toISOString().split('T')[0]
const successMessage = ref(null)
const formError = ref(null)

const specialties = [
  'Clínica Geral',
  'Cardiologia',
  'Dermatologia',
  'Ginecologia',
  'Neurologia',
  'Oftalmologia',
  'Ortopedia',
  'Pediatria',
  'Psiquiatria',
  'Urologia',
]

const form = reactive({
  patientName: '',
  doctor: '',
  specialty: '',
  date: '',
  time: '',
  notes: '',
  address: {
    cep: '',
    logradouro: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
    uf: '',
  },
})

// Busca o endereço quando o usuário sai do campo CEP
const onCepBlur = async () => {
  const result = await searchByCep(form.address.cep)
  if (result) {
    form.address.logradouro = result.logradouro || ''
    form.address.bairro = result.bairro || ''
    form.address.cidade = result.cidade || ''
    form.address.uf = result.uf || ''
    // Com a cidade preenchida, tenta buscar a previsão do tempo
    onDateOrCityChange()
  }
}

// Dispara busca de clima quando data ou cidade mudam
const onDateOrCityChange = () => {
  if (form.date && form.address.cidade) {
    checkForecast(form.address.cidade, form.date)
  }
}

const handleSubmit = async () => {
  formError.value = null
  successMessage.value = null

  if (!form.patientName || !form.doctor || !form.specialty || !form.date || !form.time) {
    formError.value = 'Preencha todos os campos obrigatórios.'
    return
  }

  const result = await createAppointment(form)

  if (result.success) {
    successMessage.value = 'Agendamento criado com sucesso! Redirecionando...'
    setTimeout(() => router.push('/dashboard'), 2000)
  } else {
    formError.value = result.message
  }
}
</script>

<style scoped>
.page-header {
  margin-bottom: 1.5rem;
}

.page-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.25rem;
}

.appointment-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.form-section {
  display: flex;
  flex-direction: column;
}

.section-title {
  font-size: 1rem;
  font-weight: 600;
  margin-bottom: 1.25rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--color-border-light);
  color: var(--color-text-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-size: 0.8125rem;
}

.cep-row {
  display: flex;
  align-items: flex-end;
  gap: 0.75rem;
  margin-bottom: 0.25rem;
}

.cep-btn {
  flex-shrink: 0;
  margin-bottom: 1.25rem;
  height: 42px;
}

.weather-loading {
  padding: 0.75rem 0;
}

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  padding-bottom: 2rem;
}
</style>
