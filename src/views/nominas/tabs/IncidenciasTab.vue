<template>
  <div>
    <div class="flex justify-content-end mb-4">
      <Button
          label="Registrar Incidencia"
          icon="pi pi-plus"
          @click="openNew"
          class="p-button-success"
      />
    </div>

    <!-- Tabla de incidencias -->
    <div class="card">
      <DataTable
          :value="incidencias"
          :loading="loading"
          paginator
          :rows="10"
          responsiveLayout="scroll"
      >
        <Column field="empleado.nombre" header="Empleado" sortable>
          <template #body="slotProps">
            {{ slotProps.data.empleado?.nombre || 'N/A' }}
          </template>
        </Column>
        <Column field="tipoIncidencia" header="Tipo" sortable></Column>
        <Column field="fechaInicio" header="Fecha Inicio">
          <template #body="slotProps">
            {{ formatDate(slotProps.data.fechaInicio) }}
          </template>
        </Column>
        <Column field="fechaFin" header="Fecha Fin">
          <template #body="slotProps">
            {{ formatDate(slotProps.data.fechaFin) }}
          </template>
        </Column>
        <Column field="diasAfectados" header="Días"></Column>
        <Column field="estatus" header="Estatus">
          <template #body="slotProps">
            <Tag
                :value="slotProps.data.estatus"
                :severity="getEstatusSeverity(slotProps.data.estatus)"
            />
          </template>
        </Column>
        <Column header="Acciones">
          <template #body="slotProps">
            <Button
                v-if="slotProps.data.estatus === 'PENDIENTE'"
                icon="pi pi-check"
                class="p-button-rounded p-button-text p-button-success mr-2"
                @click="confirmAprobar(slotProps.data)"
                v-tooltip.top="'Aprobar'"
            />
            <Button
                v-if="slotProps.data.estatus === 'PENDIENTE'"
                icon="pi pi-times"
                class="p-button-rounded p-button-text p-button-danger"
                @click="confirmRechazar(slotProps.data)"
                v-tooltip.top="'Rechazar'"
            />
          </template>
        </Column>
      </DataTable>
    </div>

    <!-- Modal Registrar Incidencia -->
    <Dialog
        v-model:visible="dialogVisible"
        header="Registrar Incidencia"
        :modal="true"
        :style="{ width: '600px' }"
    >
      <div class="grid p-fluid">
        <div class="field col-12">
          <label for="empleado">Empleado *</label>
          <Dropdown
              id="empleado"
              v-model="form.empleadoId"
              :options="empleados"
              optionLabel="nombre"
              optionValue="id"
              placeholder="Selecciona empleado"
              filter
          />
        </div>

        <div class="field col-12">
          <label for="tipoIncidencia">Tipo de Incidencia *</label>
          <Dropdown
              id="tipoIncidencia"
              v-model="form.tipoIncidencia"
              :options="tiposIncidencia"
              placeholder="Selecciona tipo"
          />
        </div>

        <div class="field col-12 md:col-6">
          <label for="fechaInicio">Fecha Inicio *</label>
          <Calendar
              id="fechaInicio"
              v-model="form.fechaInicio"
              dateFormat="yy-mm-dd"
              showIcon
          />
        </div>

        <div class="field col-12 md:col-6">
          <label for="fechaFin">Fecha Fin *</label>
          <Calendar
              id="fechaFin"
              v-model="form.fechaFin"
              dateFormat="yy-mm-dd"
              showIcon
          />
        </div>

        <div class="field col-12">
          <label for="observaciones">Observaciones</label>
          <Textarea
              id="observaciones"
              v-model="form.observaciones"
              rows="3"
          />
        </div>
      </div>

      <template #footer>
        <Button label="Cancelar" icon="pi pi-times" text @click="closeDialog" />
        <Button
            label="Registrar"
            icon="pi pi-check"
            @click="registrarIncidencia"
            :loading="loading"
        />
      </template>
    </Dialog>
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
import Dialog from 'primevue/dialog'
import Dropdown from 'primevue/dropdown'
import Calendar from 'primevue/calendar'
import Textarea from 'primevue/textarea'
import Tag from 'primevue/tag'
import Tooltip from 'primevue/tooltip'

const empleadoStore = useEmpleadoStore()
const periodoStore = usePeriodoStore()
const confirm = useConfirm()
const toast = useToast()

const incidencias = ref([])
const loading = ref(false)
const dialogVisible = ref(false)

// ✅ CORREGIDO: Agregar computed de empleados
const empleados = computed(() => empleadoStore.empleados)
const periodoActivo = computed(() => periodoStore.periodoActivo)

const tiposIncidencia = ref([
  'FALTA',
  'VACACIONES',
  'INCAPACIDAD',
  'PERMISO_CON_GOCE',
  'PERMISO_SIN_GOCE',
  'DIA_FESTIVO'
])

const form = ref({
  empleadoId: null,
  tipoIncidencia: null,
  fechaInicio: null,
  fechaFin: null,
  observaciones: ''
})

onMounted(async () => {
  await empleadoStore.fetchEmpleados()
  await periodoStore.fetchPeriodoActivo()
  await fetchIncidencias()
})

async function fetchIncidencias() {
  loading.value = true
  try {
    const response = await api.get('/incidencias')
    incidencias.value = response.data
  } catch (error) {
    console.error('Error al obtener incidencias:', error)
  } finally {
    loading.value = false
  }
}

function openNew() {
  form.value = {
    empleadoId: null,
    tipoIncidencia: null,
    fechaInicio: new Date(),
    fechaFin: new Date(),
    observaciones: ''
  }
  dialogVisible.value = true
}

async function registrarIncidencia() {
  if (!periodoActivo.value) {
    toast.add({
      severity: 'warn',
      summary: 'Sin período activo',
      detail: 'Debes crear un período activo primero',
      life: 3000
    })
    return
  }

  try {
    if (!form.value.empleadoId || !form.value.tipoIncidencia) {
      toast.add({
        severity: 'warn',
        summary: 'Campos requeridos',
        detail: 'Empleado y Tipo son obligatorios',
        life: 3000
      })
      return
    }

    const data = {
      empleadoId: form.value.empleadoId,
      periodoId: periodoActivo.value?.id,
      tipoIncidencia: form.value.tipoIncidencia,
      fechaInicio: form.value.fechaInicio.toISOString().split('T')[0],
      fechaFin: form.value.fechaFin.toISOString().split('T')[0],
      observaciones: form.value.observaciones
    }

    await api.post('/incidencias', data)

    toast.add({
      severity: 'success',
      summary: 'Éxito',
      detail: 'Incidencia registrada correctamente',
      life: 3000
    })

    closeDialog()
    await fetchIncidencias()
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: error.response?.data?.error || error.response?.data?.message || 'No se pudo registrar la incidencia',
      life: 3000
    })
  }
}

function closeDialog() {
  dialogVisible.value = false
}

function confirmAprobar(incidencia) {
  confirm.require({
    message: `¿Aprobar incidencia de ${incidencia.empleado?.nombre}?`,
    header: 'Confirmar Aprobación',
    icon: 'pi pi-check-circle',
    acceptLabel: 'Sí, aprobar',
    rejectLabel: 'Cancelar',
    acceptClass: 'p-button-success',
    accept: async () => {
      try {
        // ✅ CORREGIDO: Usar endpoint de aprobar
        await api.put(`/incidencias/${incidencia.id}/aprobar?aprobadoPor=Admin`)
        toast.add({
          severity: 'success',
          summary: 'Aprobada',
          detail: 'Incidencia aprobada correctamente',
          life: 3000
        })
        await fetchIncidencias()
      } catch (error) {
        toast.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo aprobar',
          life: 3000
        })
      }
    }
  })
}

function confirmRechazar(incidencia) {
  confirm.require({
    message: `¿Rechazar incidencia de ${incidencia.empleado?.nombre}?`,
    header: 'Confirmar Rechazo',
    icon: 'pi pi-times-circle',
    acceptLabel: 'Sí, rechazar',
    rejectLabel: 'Cancelar',
    acceptClass: 'p-button-danger',
    accept: async () => {
      try {
        await api.put(`/incidencias/${incidencia.id}/rechazar?rechazadoPor=Admin&motivo=Rechazado`)
        toast.add({
          severity: 'success',
          summary: 'Rechazada',
          detail: 'Incidencia rechazada',
          life: 3000
        })
        await fetchIncidencias()
      } catch (error) {
        toast.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo rechazar',
          life: 3000
        })
      }
    }
  })
}

function getEstatusSeverity(estatus) {
  switch (estatus) {
    case 'PENDIENTE': return 'warning'
    case 'APROBADA': return 'success'
    case 'RECHAZADA': return 'danger'
    default: return null
  }
}

function formatDate(value) {
  if (!value) return '-'
  return new Date(value).toLocaleDateString('es-MX')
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
</style>