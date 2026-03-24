<template>
  <div class="app-container">
    <Navbar @toggle-sidebar="toggleSidebar" />
    <Sidebar :visible="sidebarVisible" />

    <div class="main-content" :class="{ 'sidebar-closed': !sidebarVisible }">
      <router-view />
    </div>

    <Toast />
    <ConfirmDialog />
  </div>
</template>

<script setup>
import {ref} from 'vue'
import Navbar from './components/layout/Navbar.vue'
import Sidebar from './components/layout/Sidebar.vue'
import Toast from 'primevue/toast'
import ConfirmDialog from 'primevue/confirmdialog'

const sidebarVisible = ref(true)

function toggleSidebar() {
  sidebarVisible.value = !sidebarVisible.value
}
</script>

<style>
/* Transición suave para el contenido */
.main-content {
  transition: margin-left 0.3s ease;
}

.main-content.sidebar-closed {
  margin-left: 0 !important;
}
</style>