<template>
  <div class="app-layout">
    <AppNavbar v-if="isAuthenticated" />
    <main class="main-content">
      <RouterView v-slot="{ Component }">
        <Transition name="fade" mode="out-in">
          <component :is="Component" />
        </Transition>
      </RouterView>
    </main>
  </div>
</template>

<script setup>
import AppNavbar from './components/AppNavbar.vue';
import { useAuth } from './composables/useAuth';

const { isAuthenticated } = useAuth()
</script>
