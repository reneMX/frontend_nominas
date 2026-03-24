<template>
  <div>
    <h1 class="mb-4">Gestión de Nóminas</h1>

    <TabView class="custom-tabview">
      <!-- Tab 1: Períodos -->
      <TabPanel header="Períodos">
        <PeriodosTab />
      </TabPanel>

      <!-- Tab 2: Incidencias -->
      <TabPanel header="Incidencias">
        <IncidenciasTab />
      </TabPanel>

      <!-- Tab 3: Calcular Nóminas -->
      <TabPanel header="Calcular">
        <CalcularTab />
      </TabPanel>

      <!-- Tab 4: Reportes -->
      <TabPanel header="Reportes">
        <ReportesTab />
      </TabPanel>
    </TabView>
  </div>
</template>

<script setup>
import TabView from 'primevue/tabview'
import TabPanel from 'primevue/tabpanel'

import PeriodosTab from './tabs/PeriodosTab.vue'
import IncidenciasTab from './tabs/IncidenciasTab.vue'
import CalcularTab from './tabs/CalcularTab.vue'
import ReportesTab from './tabs/ReportesTab.vue'
</script>

<style scoped>
h1 {
  color: #1e293b;
  font-size: 1.75rem;
  font-weight: 600;
}

/* Estilos personalizados para los tabs */
:deep(.custom-tabview .p-tabview-nav) {
  gap: 2rem;
}

:deep(.custom-tabview .p-tabview-nav li) {
  margin-right: 2rem;
}

:deep(.custom-tabview .p-tabview-nav li .p-tabview-nav-link) {
  padding: 1rem 2rem;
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