<template>
  <div class="row justify-content-center">
    <div class="col-md-6 col-lg-4">
      <div class="card">
        <div class="card-header bg-success text-white">
          <h4 class="mb-0">Бүртгүүлэх</h4>
        </div>
        <div class="card-body">
          <div v-if="error" class="alert alert-danger">{{ error }}</div>
          <div v-if="success" class="alert alert-success">{{ success }}</div>
          
          <form @submit.prevent="register">
            <div class="mb-3">
              <label class="form-label">Хэрэглэгчийн нэр</label>
              <input type="text" class="form-control" v-model="username" required>
            </div>
            
            <div class="mb-3">
              <label class="form-label">И-мэйл</label>
              <input type="email" class="form-control" v-model="email" required>
            </div>
            
            <div class="mb-3">
              <label class="form-label">Нууц үг</label>
              <input type="password" class="form-control" v-model="password" required>
            </div>
            
            <button type="submit" class="btn btn-success w-100" :disabled="loading">
              {{ loading ? 'Түр хүлээнэ үү...' : 'Бүртгүүлэх' }}
            </button>
          </form>
          
          <div class="text-center mt-3">
            <router-link to="/login">Нэвтрэх</router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const username = ref('')
const email = ref('')
const password = ref('')
const error = ref('')
const success = ref('')
const loading = ref(false)

async function register() {
    error.value = ''
    success.value = ''
    loading.value = true

    try {
        const soapRequest = `<?xml version="1.0" encoding="UTF-8"?>
<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"
                  xmlns:auth="http://example.com/auth">
    <soapenv:Body>
        <auth:registerRequest>
            <auth:username>${username.value}</auth:username>
            <auth:password>${password.value}</auth:password>
            <auth:email>${email.value}</auth:email>
        </auth:registerRequest>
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
            success.value = 'Бүртгэл амжилттай! Нэвтрэх хуудас руу шилжиж байна...'
            setTimeout(() => router.push('/login'), 2000)
        } else {
            const msgMatch = xml.match(/<message>([^<]+)<\/message>/)
            error.value = msgMatch ? msgMatch[1] : 'Бүртгэл амжилтгүй!'
        }

    } catch (e) {
        console.error('Error:', e)
        error.value = 'Сервертэй холбогдож чадсангүй!'
    } finally {
        loading.value = false
    }
}
</script>