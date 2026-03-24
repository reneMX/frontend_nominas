<template>
  <div class="navbar">
    <div class="navbar-left">
      <i class="pi pi-bars menu-icon" @click="toggleSidebar"></i>
      <h2 class="app-title">Sistema de Nóminas</h2>
    </div>

    <div class="navbar-right">
      <!-- Notificaciones -->
      <Button
          icon="pi pi-bell"
          class="p-button-rounded p-button-text"
          badge="3"
          badgeClass="p-badge-danger"
          @click="toggleNotifications"
      />

      <!-- Menú de usuario -->
      <div class="user-menu">
        <Avatar
            label="U"
            class="ml-2 cursor-pointer"
            style="background-color: #2196F3; color: #ffffff"
            shape="circle"
            @click="toggleUserMenu"
        />

        <!-- Menú desplegable -->
        <Menu
            ref="userMenuRef"
            :model="userMenuItems"
            :popup="true"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
  import { ref } from 'vue'
  import Button from 'primevue/button'
  import Avatar from 'primevue/avatar'
  import Menu from 'primevue/menu'
  import { useToast } from 'primevue/usetoast'

  const emit = defineEmits(['toggle-sidebar'])
  const toast = useToast()

  const userMenuRef = ref()

  const userMenuItems = ref([
    {
      label: 'Perfil',
      icon: 'pi pi-user',
      command: () => {
        toast.add({ severity: 'info', summary: 'Perfil', detail: 'Función en desarrollo', life: 3000 })
      }
    },
    {
      label: 'Configuración',
      icon: 'pi pi-cog',
      command: () => {
        toast.add({ severity: 'info', summary: 'Configuración', detail: 'Función en desarrollo', life: 3000 })
      }
    },
    {
      separator: true
    },
    {
      label: 'Cerrar Sesión',
      icon: 'pi pi-sign-out',
      command: () => {
        toast.add({ severity: 'success', summary: 'Sesión Cerrada', detail: 'Has cerrado sesión correctamente', life: 3000 })
      }
    }
  ])

  function toggleSidebar() {
    emit('toggle-sidebar')
  }

  function toggleUserMenu(event) {
    userMenuRef.value.toggle(event)
  }

  function toggleNotifications() {
    toast.add({
      severity: 'info',
      summary: 'Notificaciones',
      detail: 'Tienes 3 notificaciones pendientes',
      life: 3000
    })
  }
</script>

<style scoped>
  .navbar {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    height: 60px;
    background: white;
    border-bottom: 1px solid #e2e8f0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 2rem;
    z-index: 999;
  }

  .navbar-left {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .menu-icon {
    font-size: 1.5rem;
    cursor: pointer;
    color: #64748b;
    display: block;  /* Siempre visible */
  }

  .app-title {
    color: #2563eb;
    font-size: 1.25rem;
    font-weight: 600;
    margin: 0;
  }

  .navbar-right {
    display: flex;
    align-items: center;
    gap: 1rem;
  }

  .user-menu {
    position: relative;
  }

  .cursor-pointer {
    cursor: pointer;
  }

  @media (max-width: 768px) {
    .app-title {
      font-size: 1rem;
    }
  }
</style>