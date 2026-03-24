<template>
  <div>
    <h1 class="mb-4">Administración de Empleados</h1>

    <TabView class="custom-tabview">
      <!-- Tab 1: Empleados -->
      <TabPanel header="Empleados">
        <EmpleadosTab />
      </TabPanel>

      <!-- Tab 2: Proyectos -->
      <TabPanel header="Proyectos">
        <ProyectosTab />
      </TabPanel>

      <!-- Tab 3: Asignaciones -->
      <TabPanel header="Asignaciones">
        <AsignacionesTab />
      </TabPanel>
    </TabView>
  </div>
</template>

<script setup>
import TabView from 'primevue/tabview'
import TabPanel from 'primevue/tabpanel'

import EmpleadosTab from './tabs/EmpleadosTab.vue'
import ProyectosTab from './tabs/ProyectosTab.vue'
import AsignacionesTab from './tabs/AsignacionesTab.vue'
</script>

<style scoped>
h1 {
  color: #1e293b;
  font-size: 1.75rem;
  font-weight: 600;
}

/* Estilos personalizados para los tabs */
:deep(.custom-tabview .p-tabview-nav) {
  gap: 2rem; /* Espaciado entre tabs */
}

:deep(.custom-tabview .p-tabview-nav li) {
  margin-right: 2rem; /* Espaciado adicional */
}

:deep(.custom-tabview .p-tabview-nav li .p-tabview-nav-link) {
  padding: 1rem 2rem; /* Más espacio interno */
  font-size: 1rem;
  font-weight: 500;
  transition: all 0.3s ease;
}

:deep(.custom-tabview .p-tabview-nav li .p-tabview-nav-link:hover) {
  background-color: #f1f5f9;
}

:deep(.custom-tabview .p-tabview-nav li.p-highlight .p-tabview-nav-link) {
  color: #2563eb;
  border-bottom: 3px solid #2563eb;
}
</style>

<style scoped>
h1 {
  color: #1e293b;
  font-size: 1.75rem;
  font-weight: 600;
}
</style>