<template>
  <div>
    <!-- Encabezado -->
    <div class="flex justify-content-between align-items-center mb-4">
      <h1>Gestión de Empleados</h1>
      <Button
          label="Nuevo Empleado"
          icon="pi pi-plus"
          @click="openNew"
          class="p-button-success"
      />
    </div>

    <!-- Tabla de empleados -->
    <div class="card">
      <DataTable
          :value="empleados"
          :loading="loading"
          paginator
          :rows="10"
          :globalFilterFields="['nombre', 'rfc', 'curp', 'puesto']"
          v-model:filters="filters"
          filterDisplay="row"
          responsiveLayout="scroll"
      >
        <template #header>
          <div class="flex justify-content-between">
            <span class="p-input-icon-left">
              <i class="pi pi-search" />
              <InputText
                  v-model="filters['global'].value"
                  placeholder="Buscar empleado..."
              />
            </span>
          </div>
        </template>

        <Column field="numeroEmpleado" header="No. Empleado" sortable></Column>
        <Column field="nombre" header="Nombre" sortable></Column>
        <Column field="rfc" header="RFC" sortable></Column>
        <Column field="puesto" header="Puesto"></Column>
        <Column field="salarioMensual" header="Salario">
          <template #body="slotProps">
            {{ formatCurrency(slotProps.data.salarioMensual) }}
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
        <Column header="Acciones" :exportable="false">
          <template #body="slotProps">
            <Button
                icon="pi pi-pencil"
                class="p-button-rounded p-button-text p-button-info mr-2"
                @click="editEmpleado(slotProps.data)"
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

    <!-- Modal de Formulario -->
    <Dialog
        v-model:visible="dialogVisible"
        :header="editMode ? 'Editar Empleado' : 'Nuevo Empleado'"
        :modal="true"
        :style="{ width: '700px' }"
        :breakpoints="{ '960px': '75vw', '640px': '90vw' }"
    >
      <div class="grid p-fluid">
        <!-- Número de Empleado -->
        <div class="field col-12 md:col-6">
          <label for="numeroEmpleado">Número de Empleado *</label>
          <InputText
              id="numeroEmpleado"
              v-model="form.numeroEmpleado"
              required
          />
        </div>

        <!-- Nombre -->
        <div class="field col-12 md:col-6">
          <label for="nombre">Nombre Completo *</label>
          <InputText
              id="nombre"
              v-model="form.nombre"
              required
          />
        </div>

        <!-- RFC -->
        <div class="field col-12 md:col-6">
          <label for="rfc">RFC *</label>
          <InputText
              id="rfc"
              v-model="form.rfc"
              maxlength="13"
              @input="form.rfc = form.rfc.toUpperCase()"
              required
          />
          <small v-if="form.rfc && form.rfc.length !== 13" class="p-error">
            El RFC debe tener 13 caracteres
          </small>
        </div>

        <!-- CURP -->
        <div class="field col-12 md:col-6">
          <label for="curp">CURP *</label>
          <InputText
              id="curp"
              v-model="form.curp"
              maxlength="18"
              @input="form.curp = form.curp.toUpperCase()"
              required
          />
          <small v-if="form.curp && form.curp.length !== 18" class="p-error">
            El CURP debe tener 18 caracteres
          </small>
        </div>

        <!-- NSS -->
        <div class="field col-12 md:col-6">
          <label for="nss">NSS *</label>
          <InputText
              id="nss"
              v-model="form.nss"
              maxlength="11"
              required
          />
          <small v-if="form.nss && form.nss.length !== 11" class="p-error">
            El NSS debe tener 11 dígitos
          </small>
        </div>

        <!-- Puesto -->
        <div class="field col-12 md:col-6">
          <label for="puesto">Puesto *</label>
          <InputText
              id="puesto"
              v-model="form.puesto"
              required
          />
        </div>

        <!-- Fecha de Nacimiento -->
        <div class="field col-12 md:col-6">
          <label for="fechaNacimiento">Fecha de Nacimiento</label>
          <Calendar
              id="fechaNacimiento"
              v-model="form.fechaNacimiento"
              dateFormat="yy-mm-dd"
              showIcon
          />
        </div>

        <!-- Fecha de Ingreso -->
        <div class="field col-12 md:col-6">
          <label for="fechaIngreso">Fecha de Ingreso *</label>
          <Calendar
              id="fechaIngreso"
              v-model="form.fechaIngreso"
              dateFormat="yy-mm-dd"
              showIcon
              required
          />
        </div>

        <!-- Tipo de Contrato -->
        <div class="field col-12 md:col-6">
          <label for="tipoContrato">Tipo de Contrato *</label>
          <Dropdown
              id="tipoContrato"
              v-model="form.tipoContrato"
              :options="tiposContrato"
              placeholder="Selecciona tipo"
              required
          />
        </div>

        <!-- Salario Diario -->
        <div class="field col-12 md:col-6">
          <label for="salarioDiario">Salario Diario *</label>
          <InputNumber
              id="salarioDiario"
              v-model="form.salarioDiario"
              mode="currency"
              currency="MXN"
              locale="es-MX"
              required
          />
        </div>

        <!-- Salario Mensual -->
        <div class="field col-12 md:col-6">
          <label for="salarioMensual">Salario Mensual *</label>
          <InputNumber
              id="salarioMensual"
              v-model="form.salarioMensual"
              mode="currency"
              currency="MXN"
              locale="es-MX"
              required
          />
        </div>

        <!-- Email -->
        <div class="field col-12 md:col-6">
          <label for="email">Email</label>
          <InputText
              id="email"
              v-model="form.email"
              type="email"
          />
        </div>

        <!-- Teléfono -->
        <div class="field col-12 md:col-6">
          <label for="telefono">Teléfono</label>
          <InputText
              id="telefono"
              v-model="form.telefono"
          />
        </div>

        <!-- Banco -->
        <div class="field col-12 md:col-6">
          <label for="banco">Banco</label>
          <InputText
              id="banco"
              v-model="form.banco"
          />
        </div>

        <!-- Cuenta Bancaria -->
        <div class="field col-12 md:col-6">
          <label for="cuentaBancaria">Cuenta Bancaria</label>
          <InputText
              id="cuentaBancaria"
              v-model="form.cuentaBancaria"
          />
        </div>

        <!-- Estatus -->
        <div class="field col-12 md:col-6">
          <label for="estatus">Estatus *</label>
          <Dropdown
              id="estatus"
              v-model="form.estatus"
              :options="estatusOptions"
              placeholder="Selecciona estatus"
              required
          />
        </div>
      </div>

      <template #footer>
        <Button label="Cancelar" icon="pi pi-times" text @click="closeDialog" />
        <Button
            label="Guardar"
            icon="pi pi-check"
            @click="saveEmpleado"
            :loading="loading"
        />
      </template>
    </Dialog>

  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useToast } from 'primevue/usetoast'
import { useEmpleadoStore } from '@/stores/empleadoStore'
import { useConfirm } from 'primevue/useconfirm'
import { FilterMatchMode } from 'primevue/api'

import DataTable from 'primevue/datatable'
import Column from 'primevue/column'
import Button from 'primevue/button'
import Dialog from 'primevue/dialog'
import InputText from 'primevue/inputtext'
import InputNumber from 'primevue/inputnumber'
import Dropdown from 'primevue/dropdown'
import Calendar from 'primevue/calendar'
import Tag from 'primevue/tag'
import ConfirmDialog from 'primevue/confirmdialog'

// Store
const empleadoStore = useEmpleadoStore()
const toast = useToast()
const confirm = useConfirm()


// Computed
const empleados = computed(() => empleadoStore.empleados)
const loading = computed(() => empleadoStore.loading)

// Filtros
const filters = ref({
  global: { value: null, matchMode: FilterMatchMode.CONTAINS }
})

// Opciones
const tiposContrato = ref(['INDETERMINADO', 'TEMPORAL', 'HONORARIOS'])
const estatusOptions = ref(['ACTIVO', 'INACTIVO', 'VACACIONES', 'LICENCIA'])

// Reactive data
const dialogVisible = ref(false)
const editMode = ref(false)
const form = ref({
  id: null,
  numeroEmpleado: '',
  nombre: '',
  rfc: '',
  curp: '',
  nss: '',
  puesto: '',
  fechaNacimiento: null,
  fechaIngreso: null,
  tipoContrato: 'INDETERMINADO',
  salarioDiario: 0,
  salarioMensual: 0,
  email: '',
  telefono: '',
  banco: '',
  cuentaBancaria: '',
  estatus: 'ACTIVO'
})

// Lifecycle
onMounted(() => {
  empleadoStore.fetchEmpleados()
})

// Methods
function openNew() {
  editMode.value = false
  form.value = {
    id: null,
    numeroEmpleado: '',
    nombre: '',
    rfc: '',
    curp: '',
    nss: '',
    puesto: '',
    fechaNacimiento: null,
    fechaIngreso: new Date(),
    tipoContrato: 'INDETERMINADO',
    salarioDiario: 0,
    salarioMensual: 0,
    email: '',
    telefono: '',
    banco: '',
    cuentaBancaria: '',
    estatus: 'ACTIVO'
  }
  dialogVisible.value = true
}

function editEmpleado(empleado) {
  editMode.value = true
  form.value = {
    ...empleado,
    fechaNacimiento: empleado.fechaNacimiento ? new Date(empleado.fechaNacimiento) : null,
    fechaIngreso: empleado.fechaIngreso ? new Date(empleado.fechaIngreso) : null
  }
  dialogVisible.value = true
}

async function saveEmpleado() {
  try {
    // Validaciones básicas
    if (!form.value.nombre || !form.value.rfc || !form.value.nss) {
      toast.add({
        severity: 'warn',
        summary: 'Campos requeridos',
        detail: 'Debes llenar todos los campos obligatorios',
        life: 3000
      })
      return
    }

    if (form.value.rfc.length !== 13) {
      toast.add({
        severity: 'warn',
        summary: 'RFC inválido',
        detail: 'El RFC debe tener 13 caracteres',
        life: 3000
      })
      return
    }

    if (form.value.curp && form.value.curp.length !== 18) {
      toast.add({
        severity: 'warn',
        summary: 'CURP inválido',
        detail: 'El CURP debe tener 18 caracteres',
        life: 3000
      })
      return
    }

    if (form.value.nss.length !== 11) {
      toast.add({
        severity: 'warn',
        summary: 'NSS inválido',
        detail: 'El NSS debe tener 11 dígitos',
        life: 3000
      })
      return
    }

    // Formatear fechas
    const empleadoData = {
      ...form.value,
      fechaNacimiento: form.value.fechaNacimiento ?
          form.value.fechaNacimiento.toISOString().split('T')[0] : null,
      fechaIngreso: form.value.fechaIngreso ?
          form.value.fechaIngreso.toISOString().split('T')[0] : null
    }

    if (editMode.value) {
      await empleadoStore.updateEmpleado(form.value.id, empleadoData)
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Empleado actualizado correctamente',
        life: 3000
      })
    } else {
      await empleadoStore.createEmpleado(empleadoData)
      toast.add({
        severity: 'success',
        summary: 'Éxito',
        detail: 'Empleado creado correctamente',
        life: 3000
      })
    }

    closeDialog()
  } catch (error) {
    console.error('Error al guardar:', error)
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: error.response?.data?.message || 'No se pudo guardar el empleado',
      life: 3000
    })
  }
}

function closeDialog() {
  dialogVisible.value = false
}

function confirmDelete(empleado) {
  confirm.require({
    message: `¿Está seguro de eliminar al empleado "${empleado.nombre}"?`,
    header: 'Confirmar Eliminación',
    icon: 'pi pi-exclamation-triangle',
    acceptLabel: 'Sí, eliminar',
    rejectLabel: 'Cancelar',
    acceptClass: 'p-button-danger',
    accept: async () => {
      await empleadoStore.deleteEmpleado(empleado.id)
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

.p-error {
  color: #e24c4c;
  font-size: 0.875rem;
}
</style>