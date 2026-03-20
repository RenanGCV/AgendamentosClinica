<template>
  <div class="auth-page">
    <div class="auth-container slide-up-enter-active">
      <!-- Header -->
      <div class="auth-header">
        <div class="auth-logo">🏥</div>
        <h1 class="auth-title">Bem-vindo de volta</h1>
        <p class="auth-subtitle">Acesse sua conta para gerenciar seus agendamentos</p>
      </div>

      <!-- Alerta de erro -->
      <div v-if="errorMessage" class="alert alert-danger">
        <span>⚠️</span>
        <span>{{ errorMessage }}</span>
      </div>

      <!-- Formulário de Login -->
      <form class="auth-form" @submit.prevent="handleSubmit" novalidate>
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
            placeholder="••••••••"
            autocomplete="current-password"
            required
          />
        </div>

        <button class="btn btn-primary btn-full mt-2" type="submit" :disabled="loading">
          <span v-if="loading">Entrando...</span>
          <span v-else>Entrar</span>
        </button>
      </form>

      <p class="auth-footer">
        Não tem uma conta?
        <RouterLink to="/register">Cadastre-se</RouterLink>
      </p>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { login, loading } = useAuth()

const form = reactive({ email: '', password: '' })
const errorMessage = ref(null)

const handleSubmit = async () => {
  errorMessage.value = null

  if (!form.email || !form.password) {
    errorMessage.value = 'Preencha todos os campos.'
    return
  }

  const result = await login({ email: form.email, password: form.password })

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
  background: radial-gradient(ellipse at 50% 0%, rgba(37, 99, 235, 0.12) 0%, transparent 70%),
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
