<template>
  <div class="row justify-content-center">
    <div class="col-md-8">
      <div class="card">
        <div class="card-header bg-info text-white d-flex justify-content-between">
          <h4 class="mb-0">Миний профайл</h4>
          <div v-if="hasProfile && !editing">
            <button class="btn btn-light btn-sm me-2" @click="startEdit">Засах</button>
            <button class="btn btn-danger btn-sm" @click="deleteProfile">Устгах</button>
          </div>
        </div>
        <div class="card-body">
          <div v-if="loading" class="text-center py-4">
            <div class="spinner-border"></div>
            <p>Ачааллаж байна...</p>
          </div>

          <div v-if="error" class="alert alert-danger">{{ error }}</div>
          <div v-if="success" class="alert alert-success">{{ success }}</div>

          <div v-if="!loading && !hasProfile && !editing" class="text-center py-4">
            <p>Та профайл үүсгээгүй байна.</p>
            <button class="btn btn-primary" @click="startEdit">Профайл үүсгэх</button>
          </div>

          <div v-if="!loading && hasProfile && !editing">
            <div class="row">
              <div class="col-md-6 mb-3">
                <strong>Нэр:</strong>
                <p>{{ profile.name || '-' }}</p>
              </div>
              <div class="col-md-6 mb-3">
                <strong>И-мэйл:</strong>
                <p>{{ profile.email || '-' }}</p>
              </div>
              <div class="col-md-6 mb-3">
                <strong>Утас:</strong>
                <p>{{ profile.phone || '-' }}</p>
              </div>
              <div class="col-md-6 mb-3">
                <strong>Хаяг:</strong>
                <p>{{ profile.address || '-' }}</p>
              </div>
              <div class="col-12">
                <strong>Танилцуулга:</strong>
                <p>{{ profile.bio || '-' }}</p>
              </div>
            </div>
          </div>

          <form v-if="editing" @submit.prevent="saveProfile">
            <div class="col-12 mb-3">
              <label class="form-label">Профайл зураг</label>
              <input type="file" class="form-control" @change="onFileChange" accept="image/*" />
            </div>
            <div v-if="form.photoUrl" class="mb-3 text-center">
              <img :src="form.photoUrl" alt="Профайл зураг" style="max-width: 120px; border-radius: 50%;" />
            </div>
            <div class="row">
              <div class="col-md-6 mb-3">
                <label class="form-label">Нэр *</label>
                <input type="text" class="form-control" v-model="form.name" required>
              </div>
              <div class="col-md-6 mb-3">
                <label class="form-label">И-мэйл</label>
                <input type="email" class="form-control" v-model="form.email">
              </div>
              <div class="col-md-6 mb-3">
                <label class="form-label">Утас</label>
                <input type="text" class="form-control" v-model="form.phone">
              </div>
              <div class="col-md-6 mb-3">
                <label class="form-label">Хаяг</label>
                <input type="text" class="form-control" v-model="form.address">
              </div>
              <div class="col-12 mb-3">
                <label class="form-label">Танилцуулга</label>
                <textarea class="form-control" v-model="form.bio" rows="3"></textarea>
              </div>
            </div>
            
            <button type="submit" class="btn btn-primary me-2" :disabled="saving">
              {{ saving ? 'Хадгалж байна...' : 'Хадгалах' }}
            </button>
            <button type="button" class="btn btn-secondary" @click="cancelEdit">Цуцлах</button>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()

const profile = ref({})
const hasProfile = ref(false)
const loading = ref(true)
const saving = ref(false)
const editing = ref(false)
const error = ref('')
const success = ref('')

const form = reactive({
    name: '',
    email: '',
    phone: '',
    address: '',
    bio: '',
    photoUrl: ''
})

const API_URL = 'https://urchin-app-yoq22.ondigitalocean.app/api/users'

async function loadProfile() {
    loading.value = true
    error.value = ''

    try {
        const response = await fetch(`${API_URL}/me`, {
            headers: {
                'Authorization': `Bearer ${auth.token}`
            }
        })

        const data = await response.json()
        
        if (data.success) {
            profile.value = data.data
            hasProfile.value = true
        }
    } catch (e) {
        hasProfile.value = false
    } finally {
        loading.value = false
    }
}

const file = ref(null)
const FILE_MANAGER_UPLOAD_URL = "https://file-manager.example.com/upload" // your backend url

function onFileChange(event) {
  const selected = event.target.files[0]
  if (selected) {
    file.value = selected
    uploadProfilePic()
  }
}

async function uploadProfilePic() {
  if (!file.value) return
  const formData = new FormData()
  formData.append("file", file.value)
  try {
    loading.value = true
    error.value = ''
    success.value = ''
    const response = await fetch(FILE_MANAGER_UPLOAD_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${auth.token}` // SOAP token passed here!
      },
      body: formData
    })
    const result = await response.json()
    if (result.url) {
      form.photoUrl = result.url // Save it for profile DB!
      success.value = "Зураг амжилттай илгээгдлээ."
    } else {
      error.value = result.message || "Зураг илгээхэд алдаа гарсан."
    }
  } catch (e) {
    error.value = "Файл илгээхэд системд алдаа гарлаа."
  } finally {
    loading.value = false
  }
}


function startEdit() {
    if (hasProfile.value) {
        form.name = profile.value.name || ''
        form.email = profile.value.email || ''
        form.phone = profile.value.phone || ''
        form.address = profile.value.address || ''
        form.bio = profile.value.bio || ''
    } else {
        form.name = ''
        form.email = ''
        form.phone = ''
        form.address = ''
        form.bio = ''
    }
    editing.value = true
}

function cancelEdit() {
    editing.value = false
}

async function saveProfile() {
    saving.value = true
    error.value = ''
    success.value = ''

    try {
        const url = hasProfile.value ? `${API_URL}/${profile.value.id}` : API_URL
        const method = hasProfile.value ? 'PUT' : 'POST'

        const response = await fetch(url, {
            method: method,
            headers: {
                'Authorization': `Bearer ${auth.token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(form)
        })

        const data = await response.json()

        if (data.success) {
            profile.value = data.data
            hasProfile.value = true
            editing.value = false
            success.value = 'Профайл амжилттай хадгалагдлаа!'
        } else {
            error.value = data.message
        }
    } catch (e) {
        error.value = 'Алдаа гарлаа!'
    } finally {
        saving.value = false
    }
}

async function deleteProfile() {
    if (!confirm('Профайл устгах уу?')) return

    error.value = ''
    success.value = ''

    try {
        const response = await fetch(`${API_URL}/${profile.value.id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${auth.token}`
            }
        })

        const data = await response.json()

        if (data.success) {
            profile.value = {}
            hasProfile.value = false
            success.value = 'Профайл устгагдлаа!'
        }
    } catch (e) {
        error.value = 'Устгахад алдаа гарлаа!'
    }
}

onMounted(() => {
    loadProfile()
})
</script>