import { createRouter, createWebHistory } from 'vue-router'

const routes = [
    {
        path: '/',
        redirect: '/dashboard',
    },
    {
        path: '/login',
        name: 'Login',
        component: () => import('../views/LoginView.vue'),
        meta: { requiresGuest: true },
    },
    {
        path: '/register',
        name: 'Register',
        component: () => import('../views/RegisterView.vue'),
        meta: { requiresGuest: true },
    },
    {
        path: '/dashboard',
        name: 'Dashboard',
        component: () => import('../views/DashboardView.vue'),
        meta: { requiresAuth: true },
    },
    {
        path: '/appointments/new',
        name: 'NewAppointment',
        component: () => import('../views/NewAppointmentView.vue'),
        meta: { requiresAuth: true },
    },
    {
        path: '/admin',
        name: 'Admin',
        component: () => import('../views/AdminView.vue'),
        meta: { requiresAuth: true, requiresSecretary: true },
    },
]

const router = createRouter({
    history: createWebHistory(),
    routes,
})

// Guard de navegação global
router.beforeEach((to, from, next) => {
    const token = localStorage.getItem('token')
    const user = JSON.parse(localStorage.getItem('user') || 'null')

    // Rota exige autenticação, mas usuário não está logado
    if (to.meta.requiresAuth && !token) {
        return next({ name: 'Login' })
    }

    // Rota é apenas para visitantes (login/register), mas usuário já está logado
    if (to.meta.requiresGuest && token) {
        return next({ name: 'Dashboard' })
    }

    // Rota exige perfil de secretário
    if (to.meta.requiresSecretary && user?.role !== 'secretary') {
        return next({ name: 'Dashboard' })
    }

    next()
})

export default router
