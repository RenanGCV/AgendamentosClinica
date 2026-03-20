<template>
  <nav class="navbar">
    <div class="navbar-inner">
      <!-- Logo -->
      <RouterLink to="/dashboard" class="navbar-brand">
        <span class="brand-icon">🏥</span>
        <span class="brand-text">ClinicaApp</span>
      </RouterLink>

      <!-- Links de Navegação -->
      <div class="navbar-links">
        <RouterLink to="/dashboard" class="nav-link" active-class="nav-link--active">
          Dashboard
        </RouterLink>
        <RouterLink to="/appointments/new" class="nav-link" active-class="nav-link--active">
          Novo Agendamento
        </RouterLink>
        <RouterLink v-if="isSecretary" to="/admin" class="nav-link" active-class="nav-link--active">
          Painel Admin
        </RouterLink>
      </div>

      <!-- Usuário + Logout -->
      <div class="navbar-user">
        <div class="user-info">
          <span class="user-avatar">{{ userInitials }}</span>
          <div class="user-details">
            <span class="user-name">{{ user?.name }}</span>
            <span class="user-role">{{ user?.role === 'secretary' ? 'Secretário(a)' : 'Paciente' }}</span>
          </div>
        </div>
        <button class="btn btn-secondary btn-sm" @click="handleLogout">Sair</button>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../composables/useAuth'

const router = useRouter()
const { user, isSecretary, logout } = useAuth()

const userInitials = computed(() => {
  if (!user.value?.name) return '?'
  return user.value.name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
})

const handleLogout = () => {
  logout()
  router.push('/login')
}
</script>

<style scoped>
.navbar {
  background-color: rgba(30, 41, 59, 0.95);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--color-border-light);
  position: sticky;
  top: 0;
  z-index: 100;
}

.navbar-inner {
  align-items: center;
  display: flex;
  gap: 2rem;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0.875rem 1.5rem;
}

.navbar-brand {
  align-items: center;
  color: var(--color-text);
  display: flex;
  font-weight: 700;
  font-size: 1.125rem;
  gap: 0.5rem;
  text-decoration: none;
  white-space: nowrap;
}

.brand-icon {
  font-size: 1.375rem;
}

.brand-text {
  background: var(--gradient-brand);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.navbar-links {
  align-items: center;
  display: flex;
  flex: 1;
  gap: 0.25rem;
}

.nav-link {
  border-radius: var(--radius-sm);
  color: var(--color-text-muted);
  font-size: 0.9rem;
  font-weight: 500;
  padding: 0.375rem 0.875rem;
  transition: all var(--transition);
}

.nav-link:hover {
  background-color: rgba(255, 255, 255, 0.06);
  color: var(--color-text);
}

.nav-link--active {
  background-color: rgba(37, 99, 235, 0.15);
  color: var(--color-primary-light);
}

.navbar-user {
  align-items: center;
  display: flex;
  gap: 1rem;
  margin-left: auto;
}

.user-info {
  align-items: center;
  display: flex;
  gap: 0.625rem;
}

.user-avatar {
  align-items: center;
  background: var(--gradient-brand);
  border-radius: 50%;
  color: white;
  display: flex;
  font-size: 0.75rem;
  font-weight: 700;
  height: 36px;
  justify-content: center;
  width: 36px;
  flex-shrink: 0;
}

.user-details {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-size: 0.875rem;
  font-weight: 600;
}

.user-role {
  color: var(--color-text-subtle);
  font-size: 0.75rem;
}
</style>
