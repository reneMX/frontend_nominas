<template>
  <div>
    <div class="flex justify-content-between align-items-center mb-4">
      <h1>Gestión de Proyectos</h1>
      <Button
          label="Nuevo Proyecto"
          icon="pi pi-plus"
          @click="openNew"
          class="p-button-success"
      />
    </div>

    <div class="card">
      <DataTable
          :value="proyectos"
          :loading="loading"
          paginator
          :rows="10"
          :globalFilterFields="['clave', 'nombre', 'cliente']"
          v-model:filters="filters"
          responsiveLayout="scroll"
      >
        <template #header>
          <div class="flex justify-content-between">
            <span class="p-input-icon-left">
              <i class="pi pi-search" />
              <InputText
                  v-model="filters['global'].value"
                  placeholder="Buscar proyecto..."
              />
            </span>
          </div>
        </template>

        <Column field="clave" header="Clave" sortable></Column>
        <Column field="nombre" header="Nombre" sortable></Column>
        <Column field="cliente" header="Cliente"></Column>
        <Column field="presupuestoTotal" header="Presupuesto">
          <template #body="slotProps">
            {{ formatCurrency(slotProps.data.presupuestoTotal) }}
          </template>
        </Column>
        <Column field="fechaInicio" header="Fecha Inicio" sortable>
          <template #body="slotProps">
            {{ formatDate(slotProps.data.fechaInicio) }}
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
                @click="editProyecto(slotProps.data)"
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
        :header="editMode ? 'Editar Proyecto' : 'Nuevo Proyecto'"
        :modal="true"
        :style="{ width: '600px' }"
    >
      <div class="grid p-fluid">
        <div class="field col-12 md:col-6">
          <label for="clave">Clave *</label>
          <InputText id="clave" v-model="form.clave" required />
        </div>

        <div class="field col-12 md:col-6">
          <label for="nombre">Nombre *</label>
          <InputText id="nombre" v-model="form.nombre" required />
        </div>

        <div class="field col-12">
          <label for="descripcion">Descripción</label>
          <Textarea id="descripcion" v-model="form.descripcion" rows="3" />
        </div>

        <div class="field col-12 md:col-6">
          <label for="cliente">Cliente</label>
          <InputText id="cliente" v-model="form.cliente" />
        </div>

        <div class="field col-12 md:col-6">
          <label for="presupuestoTotal">Presupuesto Total *</label>
          <InputNumber
              id="presupuestoTotal"
              v-model="form.presupuestoTotal"
              mode="currency"
              currency="MXN"
              locale="es-MX"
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
          <label for="fechaFinEstimada">Fecha Fin Estimada</label>
          <Calendar
              id="fechaFinEstimada"
              v-model="form.fechaFinEstimada"
              dateFormat="yy-mm-dd"
              showIcon
          />
        </div>

        <div class="field col-12 md:col-6">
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
            @click="saveProyecto"
            :loading="loading"
        />
      </template>
    </Dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useProyectoStore } from '@/stores/proyectoStore'
import { useConfirm } from 'primevue/useconfirm'
import { useToast } from 'primevue/usetoast'
import { FilterMatchMode } from 'primevue/api'

import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Dropdown from 'primevue/dropdown'
import Calendar from 'primevue/calendar'
import Textarea from 'primevue/textarea'
import Tag from 'primevue/tag'

const proyectoStore = useProyectoStore()
const confirm = useConfirm()
const toast = useToast()

const proyectos = computed(() => proyectoStore.proyectos)
const loading = computed(() => proyectoStore.loading)

const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS }
})

const estatusOptions = ref(['PLANEACION', 'EJECUCION', 'FINALIZADO', 'CANCELADO'])


const dialogVisible = ref(false)
const editMode = ref(false)
const form = ref({
  id: null,
  clave: '',
  nombre: '',
  descripcion: '',
  cliente: '',
  presupuestoTotal: 0,
  fechaInicio: null,
  fechaFinEstimada: null,
  estatus: 'ACTIVO'
})

onMounted(() => {
  proyectoStore.fetchProyectos()
})

function openNew() {
  editMode.value = false
  form.value = {
    id: null,
    clave: '',
    nombre: '',
    descripcion: '',
    cliente: '',
    presupuestoTotal: 0,
    fechaInicio: new Date(),
    fechaFinEstimada: null,
    estatus: 'ACTIVO'
  }
  dialogVisible.value = true
}

function editProyecto(proyecto) {
  editMode.value = true
  form.value = {
    ...proyecto,
    fechaInicio: proyecto.fechaInicio ? new Date(proyecto.fechaInicio) : null,
    fechaFinEstimada: proyecto.fechaFinEstimada ? new Date(proyecto.fechaFinEstimada) : null
  }
  dialogVisible.value = true
}

async function saveProyecto() {
  try {
    if (!form.value.clave || !form.value.nombre) {
      toast.add({
        severity: 'warn',
        summary: 'Campos requeridos',
        detail: 'Clave y Nombre son obligatorios',
        life: 3000
      })
      return
    }

    const proyectoData = {
      ...form.value,
      fechaInicio: form.value.fechaInicio ?
          form.value.fechaInicio.toISOString().split('T')[0] : null,
      fechaFinEstimada: form.value.fechaFinEstimada ?
          form.value.fechaFinEstimada.toISOString().split('T')[0] : null
    }

    if (editMode.value) {
      await proyectoStore.updateProyecto(form.value.id, proyectoData)
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Proyecto actualizado correctamente',
        life: 3000
      })
    } else {
      await proyectoStore.createProyecto(proyectoData)
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Proyecto creado correctamente',
        life: 3000
      })
    }

    closeDialog()
  } catch (error) {
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: 'No se pudo guardar el proyecto',
      life: 3000
    })
  }
}

function closeDialog() {
  dialogVisible.value = false
}

function confirmDelete(proyecto) {
  confirm.require({
    message: `¿Está seguro de eliminar el proyecto "${proyecto.nombre}"?`,
    header: 'Confirmar Eliminación',
    icon: 'pi pi-exclamation-triangle',
    acceptLabel: 'Sí, eliminar',
    rejectLabel: 'Cancelar',
    acceptClass: 'p-button-danger',
    accept: async () => {
      try {
        await proyectoStore.deleteProyecto(proyecto.id)
        toast.add({
          severity: 'success',
          summary: 'Éxito',
          detail: 'Proyecto eliminado correctamente',
          life: 3000
        })
      } catch (error) {
        toast.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo eliminar el proyecto',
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