<template>
  <div>
    <div class="flex justify-content-between align-items-center mb-4">
      <h1>Asignación de Empleados a Proyectos</h1>
      <Button
          label="Asignar a Proyecto"
          icon="pi pi-plus"
          @click="openNew"
          class="p-button-success"
      />
    </div>

    <div class="card">
      <DataTable
          :value="contratos"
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
        <Column field="proyecto.nombre" header="Proyecto" sortable>
          <template #body="slotProps">
            {{ slotProps.data.proyecto?.nombre || 'N/A' }}
          </template>
        </Column>
        <Column field="salarioAsignado" header="Salario Asignado">
          <template #body="slotProps">
            {{ formatCurrency(slotProps.data.salarioAsignado) }}
          </template>
        </Column>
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
                :severity="slotProps.data.estatus === 'ACTIVO' ? 'success' : 'danger'"
            />
          </template>
        </Column>
        <Column header="Acciones">
          <template #body="slotProps">
            <Button
                icon="pi pi-pencil"
                class="p-button-rounded p-button-text p-button-info mr-2"
                @click="editContrato(slotProps.data)"
            />
            <Button
                icon="pi pi-trash"
                class="p-button-rounded p-button-text p-button-danger"
                @click="confirmDelete(slotProps.data)"
            />
          </template>
        </Column>
      </DataTable>
    </div>

    <!-- Modal -->
    <Dialog
        v-model:visible="dialogVisible"
        :header="editMode ? 'Editar Contrato' : 'Asignar a Proyecto'"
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
              placeholder="Selecciona un empleado"
              filter
              :disabled="editMode"
          />
        </div>

        <div class="field col-12">
          <label for="proyecto">Proyecto *</label>
          <Dropdown
              id="proyecto"
              v-model="form.proyectoId"
              :options="proyectos"
              optionLabel="nombre"
              optionValue="id"
              placeholder="Selecciona un proyecto"
              filter
              :disabled="editMode"
          />
        </div>

        <div class="field col-12 md:col-6">
          <label for="salarioAsignado">Salario Asignado *</label>
          <InputNumber
              id="salarioAsignado"
              v-model="form.salarioAsignado"
              mode="currency"
              currency="MXN"
              locale="es-MX"
          />
        </div>

        <div class="field col-12 md:col-6">
          <label for="horasContratadas">Horas Contratadas</label>
          <InputNumber
              id="horasContratadas"
              v-model="form.horasContratadas"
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
          <label for="fechaFin">Fecha Fin</label>
          <Calendar
              id="fechaFin"
              v-model="form.fechaFin"
              dateFormat="yy-mm-dd"
              showIcon
          />
        </div>

        <div class="field col-12">
          <label for="estatus">Estatus *</label>
          <Dropdown
              id="estatus"
              v-model="form.estatus"
              :options="estatusOptions"
              placeholder="Selecciona estatus"
          />
        </div>
      </div>

      <template #footer>
        <Button label="Cancelar" icon="pi pi-times" text @click="closeDialog" />
        <Button
            label="Guardar"
            icon="pi pi-check"
            @click="saveContrato"
            :loading="loading"
        />
      </template>
    </Dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useContratoStore } from '@/stores/contratoStore'
import { useEmpleadoStore } from '@/stores/empleadoStore'
import { useProyectoStore } from '@/stores/proyectoStore'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'

import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import Dropdown from 'primevue/dropdown'
import InputNumber from 'primevue/inputnumber'
import Calendar from 'primevue/calendar'
import Tag from 'primevue/tag'

const contratoStore = useContratoStore()
const empleadoStore = useEmpleadoStore()
const proyectoStore = useProyectoStore()
const confirm = useConfirm()
const toast = useToast()

const contratos = computed(() => contratoStore.contratos)
const loading = computed(() => contratoStore.loading)
const empleados = computed(() => {
  console.log('Empleados disponibles:', empleadoStore.empleados)
  return empleadoStore.empleados
})
const proyectos = computed(() =>
    proyectoStore.proyectos.filter(p =>
        p.estatus === 'PLANEACION' || p.estatus === 'EJECUCION'
    )
)

const estatusOptions = ref(['VIGENTE', 'FINALIZADO', 'CANCELADO', 'TERMINADO ANTICIPADO'])

const dialogVisible = ref(false)
const editMode = ref(false)
const form = ref({
  id: null,
  empleadoId: null,
  proyectoId: null,
  salarioAsignado: 0,
  horasContratadas: 0,
  fechaInicio: null,
  fechaFin: null,
  estatus: 'VIGENTE'
})

onMounted(async () => {
  try {
    // Cargar empleados y proyectos en paralelo
    await Promise.all([
      empleadoStore.fetchEmpleados(),
      proyectoStore.fetchProyectos(),
      contratoStore.fetchContratos()
    ])

    console.log('Empleados cargados:', empleadoStore.empleados.length)
    console.log('Proyectos cargados:', proyectoStore.proyectos.length)
    console.log('Contratos cargados:', contratoStore.contratos.length)
  } catch (error) {
    console.error('Error al cargar datos:', error)
  }
})

function openNew() {
  editMode.value = false
  form.value = {
    id: null,
    empleadoId: null,
    proyectoId: null,
    salarioAsignado: 0,
    horasContratadas: 0,
    fechaInicio: new Date(),
    fechaFin: null,
    estatus: 'VIGENTE'
  }
  dialogVisible.value = true
}

function editContrato(contrato) {
  editMode.value = true
  form.value = {
    id: contrato.id,
    empleadoId: contrato.empleado?.id,
    proyectoId: contrato.proyecto?.id,
    salarioAsignado: contrato.salarioAsignado,
    horasContratadas: contrato.horasContratadas,
    fechaInicio: contrato.fechaInicio ? new Date(contrato.fechaInicio) : null,
    fechaFin: contrato.fechaFin ? new Date(contrato.fechaFin) : null,
    estatus: contrato.estatus
  }
  dialogVisible.value = true
}

async function saveContrato() {
  try {
    if (!form.value.empleadoId || !form.value.proyectoId) {
      toast.add({
        severity: 'warn',
        summary: 'Campos requeridos',
        detail: 'Empleado y Proyecto son obligatorios',
        life: 3000
      })
      return
    }

    const contratoData = {
      empleado: { id: form.value.empleadoId },
      proyecto: { id: form.value.proyectoId },
      salarioAsignado: form.value.salarioAsignado,
      horasContratadas: form.value.horasContratadas,
      fechaInicio: form.value.fechaInicio ?
          form.value.fechaInicio.toISOString().split('T')[0] : null,
      fechaFin: form.value.fechaFin ?
          form.value.fechaFin.toISOString().split('T')[0] : null,
      estatus: form.value.estatus
    }

    if (editMode.value) {
      await contratoStore.updateContrato(form.value.id, contratoData)
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Contrato actualizado correctamente',
        life: 3000
      })
    } else {
      await contratoStore.createContrato(contratoData)
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Contrato creado correctamente',
        life: 3000
      })
    }

    closeDialog()
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: error.response?.data?.message || 'No se pudo guardar el contrato',
      life: 3000
    })
  }
}

function closeDialog() {
  dialogVisible.value = false
}

function confirmDelete(contrato) {
  confirm.require({
    message: `¿Está seguro de eliminar este contrato?`,
    header: 'Confirmar Eliminación',
    icon: 'pi pi-exclamation-triangle',
    acceptLabel: 'Sí, eliminar',
    rejectLabel: 'Cancelar',
    acceptClass: 'p-button-danger',
    accept: async () => {
      try {
        await contratoStore.deleteContrato(contrato.id)
        toast.add({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Contrato eliminado correctamente',
          life: 3000
        })
      } catch (error) {
        toast.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo eliminar el contrato',
          life: 3000
        })
      }
    }
  })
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
.field {
  margin-bottom: 1rem;
}

.field label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
}
</style>