<template>
  <div>
    <div class="flex justify-content-end mb-4">
      <Button
          label="Crear Período"
          icon="pi pi-plus"
          @click="openNew"
          class="p-button-success"
      />
    </div>

    <!-- Período Activo -->
    <div v-if="periodoActivo" class="card mb-4 periodo-activo">
      <h3>📅 Período Activo</h3>
      <div class="grid">
        <div class="col-12 md:col-3">
          <strong>Nombre:</strong> {{ periodoActivo.nombre }}
        </div>
        <div class="col-12 md:col-3">
          <strong>Tipo:</strong> {{ periodoActivo.tipoPeriodo }}
        </div>
        <div class="col-12 md:col-3">
          <strong>Inicio:</strong> {{ formatDate(periodoActivo.fechaInicio) }}
        </div>
        <div class="col-12 md:col-3">
          <strong>Fin:</strong> {{ formatDate(periodoActivo.fechaFin) }}
        </div>
      </div>
    </div>

    <!-- Tabla de períodos -->
    <div class="card">
      <DataTable
          :value="periodos"
          :loading="loading"
          paginator
          :rows="10"
          responsiveLayout="scroll"
      >
        <Column field="nombre" header="Nombre" sortable></Column>
        <Column field="tipoPeriodo" header="Tipo" sortable></Column>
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
                v-if="slotProps.data.estatus === 'ABIERTO'"
                icon="pi pi-lock-open"
                class="p-button-rounded p-button-text p-button-success mr-2"
                @click="confirmCerrar(slotProps.data)"
                v-tooltip.top="'Cerrar Período'"
            />
            <Button
                v-if="slotProps.data.estatus === 'CERRADO'"
                icon="pi pi-lock"
                class="p-button-rounded p-button-text p-button-warning"
                @click="confirmAbrir(slotProps.data)"
                v-tooltip.top="'Reabrir Período'"
            />
          </template>
        </Column>
      </DataTable>
    </div>

    <!-- Modal Crear Período -->
    <Dialog
        v-model:visible="dialogVisible"
        header="Crear Nuevo Período"
        :modal="true"
        :style="{ width: '500px' }"
    >
      <div class="grid p-fluid">
        <div class="field col-12">
          <label for="tipoPeriodo">Tipo de Período *</label>
          <Dropdown
              id="tipoPeriodo"
              v-model="form.tipoPeriodo"
              :options="tiposPeriodo"
              placeholder="Selecciona tipo"
          />
        </div>

        <div class="field col-12 md:col-6">
          <label for="anio">Año *</label>
          <InputNumber
              id="anio"
              v-model="form.anio"
              :min="2024"
              :max="2030"
              :useGrouping="false"
          />
        </div>

        <div class="field col-12 md:col-6">
          <label for="mes">Mes *</label>
          <Dropdown
              id="mes"
              v-model="form.mes"
              :options="meses"
              optionLabel="label"
              optionValue="value"
              placeholder="Selecciona mes"
          />
        </div>

        <div class="field col-12 md:col-6" v-if="form.tipoPeriodo === 'QUINCENAL'">
          <label for="numeroPeriodo">Quincena *</label>
          <Dropdown
              id="numeroPeriodo"
              v-model="form.numeroPeriodo"
              :options="[1, 2]"
              placeholder="1 o 2"
          />
        </div>
      </div>

      <template #footer>
        <Button label="Cancelar" icon="pi pi-times" text @click="closeDialog" />
        <Button
            label="Crear"
            icon="pi pi-check"
            @click="crearPeriodo"
            :loading="loading"
        />
      </template>
    </Dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { usePeriodoStore } from '@/stores/periodoStore'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'

import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import Dropdown from 'primevue/dropdown'
import InputNumber from 'primevue/inputnumber'
import Tag from 'primevue/tag'
import Tooltip from 'primevue/tooltip'

const periodoStore = usePeriodoStore()
const confirm = useConfirm()
const toast = useToast()

const periodos = computed(() => periodoStore.periodos)
const periodoActivo = computed(() => periodoStore.periodoActivo)
const loading = computed(() => periodoStore.loading)

const dialogVisible = ref(false)
const tiposPeriodo = ref(['QUINCENAL', 'MENSUAL', 'SEMANAL'])
const meses = ref([
  { label: 'Enero', value: 1 },
  { label: 'Febrero', value: 2 },
  { label: 'Marzo', value: 3 },
  { label: 'Abril', value: 4 },
  { label: 'Mayo', value: 5 },
  { label: 'Junio', value: 6 },
  { label: 'Julio', value: 7 },
  { label: 'Agosto', value: 8 },
  { label: 'Septiembre', value: 9 },
  { label: 'Octubre', value: 10 },
  { label: 'Noviembre', value: 11 },
  { label: 'Diciembre', value: 12 }
])

const form = ref({
  tipoPeriodo: 'QUINCENAL',
  anio: new Date().getFullYear(),
  mes: new Date().getMonth() + 1,
  numeroPeriodo: 1
})

onMounted(async () => {
  await periodoStore.fetchPeriodos()

  // Intentar obtener período activo (puede no existir)
  try {
    await periodoStore.fetchPeriodoActivo()
  } catch (error) {
    console.log('No hay período activo todavía')
  }
})

function openNew() {
  form.value = {
    tipoPeriodo: 'QUINCENAL',
    anio: new Date().getFullYear(),
    mes: new Date().getMonth() + 1,
    numeroPeriodo: 1
  }
  dialogVisible.value = true
}

async function crearPeriodo() {
  try {
    await periodoStore.crearPeriodo(form.value)
    toast.add({
      severity: 'success',
      summary: 'Éxito',
      detail: 'Período creado correctamente',
      life: 3000
    })
    closeDialog()
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: error.response?.data?.error || error.response?.data?.message || 'No se pudo crear el período',
      life: 3000
    })
  }
}

function closeDialog() {
  dialogVisible.value = false
}

function confirmCerrar(periodo) {
  confirm.require({
    message: `¿Está seguro de cerrar el período "${periodo.nombre}"? Esta acción consolidará todas las nóminas.`,
    header: 'Confirmar Cierre',
    icon: 'pi pi-exclamation-triangle',
    acceptLabel: 'Sí, cerrar',
    rejectLabel: 'Cancelar',
    acceptClass: 'p-button-warning',
    accept: async () => {
      try {
        await periodoStore.cerrarPeriodo(periodo.id)
        toast.add({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Período cerrado correctamente',
          life: 3000
        })
      } catch (error) {
        toast.add({
          severity: 'error',
          summary: 'Error',
          detail: error.response?.data?.error || 'No se pudo cerrar el período',
          life: 3000
        })
      }
    }
  })
}

function confirmAbrir(periodo) {
  confirm.require({
    message: `¿Está seguro de reabrir el período "${periodo.nombre}"?`,
    header: 'Confirmar Reapertura',
    icon: 'pi pi-exclamation-triangle',
    acceptLabel: 'Sí, reabrir',
    rejectLabel: 'Cancelar',
    acceptClass: 'p-button-success',
    accept: async () => {
      try {
        await periodoStore.abrirPeriodo(periodo.id)
        toast.add({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Período reabierto correctamente',
          life: 3000
        })
      } catch (error) {
        toast.add({
          severity: 'error',
          summary: 'Error',
          detail: error.response?.data?.error || 'No se pudo reabrir el período',
          life: 3000
        })
      }
    }
  })
}

function getEstatusSeverity(estatus) {
  switch (estatus) {
    case 'ABIERTO': return 'success'
    case 'CERRADO': return 'warning'
    case 'PROCESADO': return 'info'
    default: return null
  }
}

function formatDate(value) {
  if (!value) return '-'
  return new Date(value).toLocaleDateString('es-MX')
}
</script>

<style scoped>
.periodo-activo {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 1.5rem;
}

.periodo-activo h3 {
  color: white;
  margin-bottom: 1rem;
}

.field {
  margin-bottom: 1rem;
}

.field label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
}
</style>