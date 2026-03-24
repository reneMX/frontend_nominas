<template>
  <div>
    <h1>Dashboard</h1>

    <div class="card mt-4">
      <h3>Test de Conexión Backend</h3>
      <Button label="Obtener Empleados" @click="testBackend" :loading="loading" />

      <div v-if="empleados.length > 0" class="mt-3">
        <h4>✅ Conexión exitosa! Empleados obtenidos:</h4>
        <ul>
          <li v-for="emp in empleados" :key="emp.id">
            {{ emp.nombre }} - {{ emp.rfc }}
          </li>
        </ul>
      </div>

      <Message v-if="error" severity="error" class="mt-3">{{ error }}</Message>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import Button from 'primevue/button'
import Message from 'primevue/message'
import api from '@/services/api'

const empleados = ref([])
const loading = ref(false)
const error = ref(null)

async function testBackend() {
  loading.value = true
  error.value = null

  try {
    const response = await api.get('/empleados')
    empleados.value = response.data
    console.log('✅ Empleados obtenidos:', response.data)
  } catch (err) {
    error.value = 'Error al conectar con el backend: ' + err.message
    console.error('❌ Error:', err)
  } finally {
    loading.value = false
  }
}
</script>