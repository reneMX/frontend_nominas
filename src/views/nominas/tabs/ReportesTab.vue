<template>
  <div>
    <!-- Selección de Nómina -->
    <div class="card mb-4">
      <h3>Seleccionar Nómina</h3>
      <div class="grid">
        <div class="field col-12 md:col-6">
          <label for="periodo">Período</label>
          <Dropdown
              id="periodo"
              v-model="selectedPeriodo"
              :options="periodos"
              optionLabel="nombre"
              optionValue="id"
              placeholder="Selecciona período"
              @change="fetchNominas"
          />
        </div>

        <div class="field col-12 md:col-6">
          <label for="nomina">Nómina</label>
          <Dropdown
              id="nomina"
              v-model="selectedNomina"
              :options="nominas"
              optionLabel="label"
              optionValue="id"
              placeholder="Selecciona nómina"
              :disabled="!selectedPeriodo"
          />
        </div>
      </div>
    </div>

    <!-- Acciones de Reportes -->
    <div class="grid">
      <div class="col-12 md:col-6 lg:col-3">
        <div class="card action-card">
          <i class="pi pi-file-pdf action-icon pdf"></i>
          <h3>PDF Individual</h3>
          <p>Generar recibo de nómina en PDF</p>
          <Button
              label="Generar PDF"
              icon="pi pi-file-pdf"
              @click="generarPDF"
              :disabled="!selectedNomina"
              :loading="loadingPDF"
              class="p-button-danger"
          />
        </div>
      </div>

      <div class="col-12 md:col-6 lg:col-3">
        <div class="card action-card">
          <i class="pi pi-file-excel action-icon excel"></i>
          <h3>Excel Consolidado</h3>
          <p>Exportar todas las nóminas del período</p>
          <Button
              label="Exportar Excel"
              icon="pi pi-file-excel"
              @click="exportarExcel"
              :disabled="!selectedPeriodo"
              :loading="loadingExcel"
              class="p-button-success"
          />
        </div>
      </div>

      <div class="col-12 md:col-6 lg:col-3">
        <div class="card action-card">
          <i class="pi pi-send action-icon email"></i>
          <h3>Enviar Email</h3>
          <p>Enviar recibo por correo electrónico</p>
          <Button
              label="Enviar Email"
              icon="pi pi-send"
              @click="enviarEmail"
              :disabled="!selectedNomina"
              :loading="loadingEmail"
              class="p-button-info"
          />
        </div>
      </div>

      <div class="col-12 md:col-6 lg:col-3">
        <div class="card action-card">
          <i class="pi pi-verified action-icon cfdi"></i>
          <h3>Timbrar CFDI</h3>
          <p>Generar y timbrar CFDI 4.0</p>
          <Button
              label="Timbrar"
              icon="pi pi-verified"
              @click="timbrarCFDI"
              :disabled="!selectedNomina"
              :loading="loadingTimbrado"
              class="p-button-warning"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { usePeriodoStore } from '@/stores/periodoStore'
import { useToast } from 'primevue/usetoast'
import api from '@/services/api'

import Button from 'primevue/button'
import Dropdown from 'primevue/dropdown'

const periodoStore = usePeriodoStore()
const toast = useToast()

const periodos = computed(() => periodoStore.periodos)

const selectedPeriodo = ref(null)
const selectedNomina = ref(null)
const nominas = ref([])

const loadingPDF = ref(false)
const loadingExcel = ref(false)
const loadingEmail = ref(false)
const loadingTimbrado = ref(false)

onMounted(async () => {
  await periodoStore.fetchPeriodos()
})

async function fetchNominas() {
  if (!selectedPeriodo.value) return

  try {
    const response = await api.get(`/nominas/periodo/${selectedPeriodo.value}`)
    nominas.value = response.data.map(n => ({
      id: n.id,
      label: `${n.reciboId} - ${n.empleado?.nombre}`
    }))
  } catch (error) {
    console.error('Error al obtener nóminas:', error)
  }
}

async function generarPDF() {
  loadingPDF.value = true
  try {
    const response = await api.get(`/reportes/nomina/${selectedNomina.value}/pdf`, {
      responseType: 'blob'
    })

    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `nomina_${selectedNomina.value}.pdf`)
    document.body.appendChild(link)
    link.click()
    link.remove()

    toast.add({
      severity: 'success',
      summary: 'PDF Generado',
      detail: 'El PDF se ha descargado correctamente',
      life: 3000
    })
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'No se pudo generar el PDF',
      life: 3000
    })
  } finally {
    loadingPDF.value = false
  }
}

async function exportarExcel() {
  loadingExcel.value = true
  try {
    const response = await api.get(`/reportes/periodo/${selectedPeriodo.value}/excel`, {
      responseType: 'blob'
    })

    const url = window.URL.createObjectURL(new Blob([response.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `nominas_periodo_${selectedPeriodo.value}.xlsx`)
    document.body.appendChild(link)
    link.click()
    link.remove()

    toast.add({
      severity: 'success',
      summary: 'Excel Generado',
      detail: 'El archivo Excel se ha descargado correctamente',
      life: 3000
    })
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'No se pudo generar el Excel',
      life: 3000
    })
  } finally {
    loadingExcel.value = false
  }
}

async function enviarEmail() {
  loadingEmail.value = true
  try {
    await api.post(`/reportes/nomina/${selectedNomina.value}/email`)

    toast.add({
      severity: 'success',
      summary: 'Email Enviado',
      detail: 'El recibo se ha enviado por correo electrónico',
      life: 3000
    })
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'No se pudo enviar el email',
      life: 3000
    })
  } finally {
    loadingEmail.value = false
  }
}

async function timbrarCFDI() {
  loadingTimbrado.value = true
  try {
    await api.post(`/reportes/nomina/${selectedNomina.value}/timbrar`)

    toast.add({
      severity: 'success',
      summary: 'CFDI Timbrado',
      detail: 'El CFDI se ha timbrado correctamente',
      life: 3000
    })
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'No se pudo timbrar el CFDI',
      life: 3000
    })
  } finally {
    loadingTimbrado.value = false
  }
}
</script>

<style scoped>
.field {
  margin-bottom: 1rem;
}

.field label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.action-card {
  text-align: center;
  padding: 2rem 1rem;
}

.action-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.action-icon.pdf {
  color: #e53935;
}

.action-icon.excel {
  color: #43a047;
}

.action-icon.email {
  color: #1e88e5;
}

.action-icon.cfdi {
  color: #fb8c00;
}

.action-card h3 {
  font-size: 1.25rem;
  margin-bottom: 0.5rem;
}

.action-card p {
  color: #64748b;
  margin-bottom: 1.5rem;
}
</style>