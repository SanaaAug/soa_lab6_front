import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useAuthStore = defineStore('auth', () => {
    const token = ref(localStorage.getItem('token') || null)
    const userId = ref(localStorage.getItem('userId') || null)
    const username = ref(localStorage.getItem('username') || null)

    function setAuth(data) {
        token.value = data.token
        userId.value = data.userId
        username.value = data.username

        localStorage.setItem('token', data.token)
        localStorage.setItem('userId', data.userId)
        localStorage.setItem('username', data.username)
    }

    function logout() {
        token.value = null
        userId.value = null
        username.value = null

        localStorage.removeItem('token')
        localStorage.removeItem('userId')
        localStorage.removeItem('username')
    }

    return { token, userId, username, setAuth, logout }
})