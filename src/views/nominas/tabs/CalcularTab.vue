<template>
  <div>
    <!-- Período Activo Info -->
    <div v-if="periodoActivo" class="card mb-4 periodo-info">
      <h3>📅 Calcular Nóminas - {{ periodoActivo.nombre }}</h3>
      <p>Período: {{ formatDate(periodoActivo.fechaInicio) }} - {{ formatDate(periodoActivo.fechaFin) }}</p>
    </div>

    <div v-else class="card mb-4">
      <Message severity="warn">No hay período activo. Crea un período primero.</Message>
    </div>

    <!-- Opciones de Cálculo -->
    <div class="grid">
      <div class="col-12 md:col-6">
        <div class="card">
          <h3>💵 Calcular Individual</h3>
          <p>Calcular nómina de un empleado específico</p>

          <div class="p-fluid">
            <div class="field">
              <label for="empleado">Empleado</label>
              <Dropdown
                  id="empleado"
                  v-model="selectedEmpleado"
                  :options="empleados"
                  optionLabel="nombre"
                  optionValue="id"
                  placeholder="Selecciona empleado"
                  filter
              />
            </div>

            <div class="field">
              <label for="diasTrabajados">Días Trabajados</label>
              <InputNumber
                  id="diasTrabajados"
                  v-model="diasTrabajados"
                  :min="1"
                  :max="31"
              />
            </div>

            <Button
                label="Calcular Nómina"
                icon="pi pi-calculator"
                @click="calcularIndividual"
                :loading="loading"
                :disabled="!selectedEmpleado || !periodoActivo"
            />
          </div>
        </div>
      </div>

      <div class="col-12 md:col-6">
        <div class="card">
          <h3>📊 Calcular Todas</h3>
          <p>Calcular nóminas de todos los empleados activos</p>

          <div class="p-fluid mt-4">
            <Button
                label="Calcular Todas las Nóminas"
                icon="pi pi-users"
                @click="confirmCalcularTodas"
                :loading="loading"
                :disabled="!periodoActivo || empleados.length === 0"
                class="p-button-info"
            />
          </div>

          <div class="mt-3">
            <small class="text-muted">
              Se calcularán {{ empleados.length }} nóminas para el período activo
            </small>
          </div>

          <!-- Progreso del cálculo masivo -->
          <div v-if="calculoProgress > 0 && calculoProgress < 100" class="mt-3">
            <ProgressBar :value="calculoProgress" :showValue="true" />
            <small class="text-muted">Calculando {{ calculoActual }} de {{ empleados.length }}...</small>
          </div>
        </div>
      </div>
    </div>

    <!-- Tabla de Nóminas Calculadas -->
    <div class="card mt-4">
      <h3>Nóminas del Período</h3>
      <DataTable
          :value="nominas"
          :loading="loadingNominas"
          paginator
          :rows="10"
      >
        <Column field="reciboId" header="Recibo"></Column>
        <Column field="empleado.nombre" header="Empleado">
          <template #body="slotProps">
            {{ slotProps.data.empleado?.nombre || 'N/A' }}
          </template>
        </Column>
        <Column field="diasTrabajados" header="Días"></Column>
        <Column field="totalPercepciones" header="Percepciones">
          <template #body="slotProps">
            {{ formatCurrency(slotProps.data.totalPercepciones) }}
          </template>
        </Column>
        <Column field="totalDeducciones" header="Deducciones">
          <template #body="slotProps">
            {{ formatCurrency(slotProps.data.totalDeducciones) }}
          </template>
        </Column>
        <Column field="totalNeto" header="Neto">
          <template #body="slotProps">
            <strong>{{ formatCurrency(slotProps.data.totalNeto) }}</strong>
          </template>
        </Column>
      </DataTable>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useEmpleadoStore } from '@/stores/empleadoStore'
import { usePeriodoStore } from '@/stores/periodoStore'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'
import api from '@/services/api'

import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Dropdown from 'primevue/dropdown'
import InputNumber from 'primevue/inputnumber'
import Message from 'primevue/message'
import ProgressBar from 'primevue/progressbar'

const empleadoStore = useEmpleadoStore()
const periodoStore = usePeriodoStore()
const confirm = useConfirm()
const toast = useToast()

const empleados = computed(() => empleadoStore.empleadosActivos)
const periodoActivo = computed(() => periodoStore.periodoActivo)

const selectedEmpleado = ref(null)
const diasTrabajados = ref(15)
const loading = ref(false)
const loadingNominas = ref(false)
const nominas = ref([])
const calculoProgress = ref(0)
const calculoActual = ref(0)

onMounted(async () => {
  await empleadoStore.fetchEmpleados()
  await periodoStore.fetchPeriodoActivo()
  if (periodoActivo.value) {
    await fetchNominas()
  }
})

async function calcularIndividual() {
  loading.value = true
  try {
    const data = {
      empleadoId: selectedEmpleado.value,
      periodoId: periodoActivo.value.id,
      diasTrabajados: diasTrabajados.value
    }

    await api.post('/nominas/calcular', data)

    toast.add({
      severity: 'success',
      summary: 'Éxito',
      detail: 'Nómina calculada correctamente',
      life: 3000
    })

    await fetchNominas()
    selectedEmpleado.value = null
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: error.response?.data?.error || error.response?.data?.message || 'No se pudo calcular la nómina',
      life: 3000
    })
  } finally {
    loading.value = false
  }
}

function confirmCalcularTodas() {
  confirm.require({
    message: `¿Calcular nóminas para ${empleados.value.length} empleados activos del período ${periodoActivo.value.nombre}?`,
    header: 'Confirmar Cálculo Masivo',
    icon: 'pi pi-exclamation-triangle',
    acceptLabel: 'Sí, calcular todas',
    rejectLabel: 'Cancelar',
    accept: async () => {
      await calcularTodas()
    }
  })
}

// ✅ CORREGIDO: Calcular todas en loop
async function calcularTodas() {
  loading.value = true
  calculoProgress.value = 0
  calculoActual.value = 0

  let exitosas = 0
  let fallidas = 0

  try {
    const total = empleados.value.length

    for (let i = 0; i < total; i++) {
      const empleado = empleados.value[i]
      calculoActual.value = i + 1
      calculoProgress.value = Math.round(((i + 1) / total) * 100)

      try {
        const data = {
          empleadoId: empleado.id,
          periodoId: periodoActivo.value.id,
          diasTrabajados: diasTrabajados.value
        }

        await api.post('/nominas/calcular', data)
        exitosas++
      } catch (error) {
        console.error(`Error al calcular nómina de ${empleado.nombre}:`, error)
        fallidas++
      }
    }

    toast.add({
      severity: exitosas > 0 ? 'success' : 'error',
      summary: 'Cálculo Completado',
      detail: `Exitosas: ${exitosas}, Fallidas: ${fallidas}`,
      life: 5000
    })

    await fetchNominas()
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'Error en el cálculo masivo',
      life: 3000
    })
  } finally {
    loading.value = false
    calculoProgress.value = 0
    calculoActual.value = 0
  }
}

// ✅ CORREGIDO: Usar endpoint correcto
async function fetchNominas() {
  if (!periodoActivo.value) return

  loadingNominas.value = true
  try {
    const response = await api.get(`/nominas/periodo-id/${periodoActivo.value.id}`)
    nominas.value = response.data
  } catch (error) {
    console.error('Error al obtener nóminas:', error)
    nominas.value = []
  } finally {
    loadingNominas.value = false
  }
}

function formatCurrency(value) {
  if (!value) return '$0.00'
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN'
  }).format(value)
}

function formatDate(value) {
  if (!value) return '-'
  return new Date(value).toLocaleDateString('es-MX')
}
</script>

<style scoped>
.periodo-info {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1.5rem;
}

.periodo-info h3,
.periodo-info p {
  color: white;
  margin: 0.5rem 0;
}

.field {
  margin-bottom: 1rem;
}

.field label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
}

.text-muted {
  color: #64748b;
}
</style>