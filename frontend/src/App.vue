<script setup>
import { onBeforeUnmount, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import NavBar from './components/NavBar.vue'
import { useAuthStore } from './stores/auth'

const auth = useAuthStore()
const router = useRouter()

function handleSessionExpired() {
  auth.logout()
  router.replace({ name: 'login' })
}

onMounted(() => window.addEventListener('auth:expired', handleSessionExpired))
onBeforeUnmount(() => window.removeEventListener('auth:expired', handleSessionExpired))
</script>

<template>
  <div>
    <NavBar />
    <main>
      <router-view />
    </main>
  </div>
</template>
