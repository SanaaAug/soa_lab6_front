<template>
  <div>
    <!-- Navbar -->
    <nav class="navbar navbar-expand-lg navbar-dark bg-primary">
      <div class="container">
        <router-link class="navbar-brand" to="/">Lab 06 - SOA</router-link>
        
        <div class="navbar-nav ms-auto">
          <template v-if="!auth.token">
            <router-link class="nav-link" to="/login">Нэвтрэх</router-link>
            <router-link class="nav-link" to="/register">Бүртгүүлэх</router-link>
          </template>
          
          <template v-else>
            <span class="nav-link text-light">{{ auth.username }}</span>
            <router-link class="nav-link" to="/profile">Профайл</router-link>
            <a class="nav-link" href="#" @click.prevent="logout">Гарах</a>
          </template>
        </div>
      </div>
    </nav>

    <!-- Content -->
    <div class="container mt-4">
      <router-view />
    </div>
  </div>
</template>

<script setup>
import { useAuthStore } from './stores/auth'
import { useRouter } from 'vue-router'

const auth = useAuthStore()
const router = useRouter()

function logout() {
    auth.logout()
    router.push('/login')
}
</script>