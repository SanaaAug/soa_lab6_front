<template>
  <div class="row justify-content-center">
    <div class="col-md-6 col-lg-4">
      <div class="card">
        <div class="card-header bg-primary text-white">
          <h4 class="mb-0">Нэвтрэх</h4>
        </div>
        <div class="card-body">
          <div v-if="error" class="alert alert-danger">{{ error }}</div>
          <div v-if="success" class="alert alert-success">{{ success }}</div>
          
          <form @submit.prevent="login">
            <div class="mb-3">
              <label class="form-label">Хэрэглэгчийн нэр</label>
              <input type="text" class="form-control" v-model="username" required>
            </div>
            
            <div class="mb-3">
              <label class="form-label">Нууц үг</label>
              <input type="password" class="form-control" v-model="password" required>
            </div>
            
            <button type="submit" class="btn btn-primary w-100" :disabled="loading">
              {{ loading ? 'Түр хүлээнэ үү...' : 'Нэвтрэх' }}
            </button>
          </form>
          
          <div class="text-center mt-3">
            <router-link to="/register">Бүртгүүлэх</router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const router = useRouter()
const auth = useAuthStore()

const username = ref('')
const password = ref('')
const error = ref('')
const success = ref('')
const loading = ref(false)

async function login() {
    error.value = ''
    success.value = ''
    loading.value = true

    try {
        const soapRequest = `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:auth="http://example.com/auth">
    <soapenv:Body>
        <auth:loginRequest>
            <auth:username>${username.value}</auth:username>
            <auth:password>${password.value}</auth:password>
        </auth:loginRequest>
    </soapenv:Body>
</soapenv:Envelope>`

        const response = await fetch('https://king-prawn-app-m3dub.ondigitalocean.app/ws', {
            method: 'POST',
            headers: {
                'Content-Type': 'text/xml'
            },
            body: soapRequest
        })

        const xml = await response.text()
        console.log('Response:', xml)

        if (xml.includes('>true<') || xml.includes('success>true')) {
            const tokenMatch = xml.match(/<token>([^<]+)<\/token>/)
            const userIdMatch = xml.match(/<userId>([^<]+)<\/userId>/)

            if (tokenMatch && userIdMatch) {
                auth.setAuth({
                    token: tokenMatch[1],
                    userId: userIdMatch[1],
                    username: username.value
                })
                
                success.value = 'Амжилттай нэвтэрлээ!'
                setTimeout(() => router.push('/profile'), 1000)
            }
        } else {
            error.value = 'Хэрэглэгчийн нэр эсвэл нууц үг буруу!'
        }

    } catch (e) {
        console.error('Error:', e)
        error.value = 'Сервертэй холбогдож чадсангүй!'
    } finally {
        loading.value = false
    }
}
</script>