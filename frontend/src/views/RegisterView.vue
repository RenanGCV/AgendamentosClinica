<template>
  <div class="auth-page">
    <div class="auth-container slide-up-enter-active">
      <div class="auth-header">
        <div class="auth-logo">🏥</div>
        <h1 class="auth-title">Criar conta</h1>
        <p class="auth-subtitle">Preencha os dados para se cadastrar no sistema</p>
      </div>

      <div v-if="errorMessage" class="alert alert-danger">
        <span>⚠️</span>
        <span>{{ errorMessage }}</span>
      </div>

      <form class="auth-form" @submit.prevent="handleSubmit" novalidate>
        <div class="form-group">
          <label class="form-label" for="name">Nome completo</label>
          <input
            id="name"
            v-model="form.name"
            class="form-input"
            type="text"
            placeholder="João Silva"
            autocomplete="name"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label" for="email">E-mail</label>
          <input
            id="email"
            v-model="form.email"
            class="form-input"
            type="email"
            placeholder="seu@email.com"
            autocomplete="email"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label" for="password">Senha</label>
          <input
            id="password"
            v-model="form.password"
            class="form-input"
            type="password"
            placeholder="Mínimo 6 caracteres"
            autocomplete="new-password"
            required
          />
        </div>

        <div class="form-group">
          <label class="form-label" for="role">Tipo de conta</label>
          <select id="role" v-model="form.role" class="form-select">
            <option value="patient">Paciente</option>
            <option value="secretary">Secretário(a)</option>
          </select>
        </div>

        <button class="btn btn-primary btn-full mt-2" type="submit" :disabled="loading">
          <span v-if="loading">Criando conta...</span>
          <span v-else>Criar conta</span>
        </button>
      </form>

      <p class="auth-footer">
        Já tem uma conta?
        <RouterLink to="/login">Fazer login</RouterLink>
      </p>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { register, loading } = useAuth()

const form = reactive({ name: '', email: '', password: '', role: 'patient' })
const errorMessage = ref(null)

const handleSubmit = async () => {
  errorMessage.value = null

  if (!form.name || !form.email || !form.password) {
    errorMessage.value = 'Preencha todos os campos obrigatórios.'
    return
  }

  if (form.password.length < 6) {
    errorMessage.value = 'A senha deve ter pelo menos 6 caracteres.'
    return
  }

  const result = await register(form)

  if (result.success) {
    router.push('/dashboard')
  } else {
    errorMessage.value = result.message
  }
}
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1rem;
  background: radial-gradient(ellipse at 50% 0%, rgba(124, 58, 237, 0.1) 0%, transparent 70%),
    var(--color-bg);
}

.auth-container {
  background: var(--gradient-card);
  border: 1px solid var(--color-border-light);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-glow);
  padding: 2.5rem;
  width: 100%;
  max-width: 420px;
}

.auth-header {
  text-align: center;
  margin-bottom: 2rem;
}

.auth-logo {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.auth-title {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 0.375rem;
}

.auth-subtitle {
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

.auth-form {
  display: flex;
  flex-direction: column;
}

.auth-footer {
  color: var(--color-text-muted);
  font-size: 0.875rem;
  margin-top: 1.5rem;
  text-align: center;
}
</style>
