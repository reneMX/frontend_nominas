<template>
  <div :class="['sidebar', { 'sidebar-hidden': !visible }]">
    <div class="sidebar-logo">
      <i class="pi pi-wallet" style="font-size: 2rem; color: #2563eb;"></i>
    </div>

    <Menu :model="items" class="sidebar-menu">
      <template #item="{ item }">
        <router-link
            :to="item.to"
            class="p-menuitem-link"
            :class="{ 'router-link-active': $route.path === item.to }"
        >
          <span :class="item.icon"></span>
          <span class="ml-2">{{ item.label }}</span>
        </router-link>
      </template>
    </Menu>
  </div>
</template>

<script setup>
  import { ref } from 'vue'
  import Menu from 'primevue/menu'

  defineProps({
    visible: {
      type: Boolean,
      default: true
    }
  })

  const items = ref([
    {
      label: 'Dashboard',
      icon: 'pi pi-chart-bar',
      to: '/'
    },
    {
      separator: true
    },
    {
      label: 'Admin. Empleados',
      icon: 'pi pi-users',
      to: '/admin-empleados'
    },
    {
      separator: true
    },
    {
      label: 'Gestión de Nóminas',
      icon: 'pi pi-wallet',
      to: '/gestion-nominas'
    }
    // {
    //   label: 'Empleados',
    //   icon: 'pi pi-users',
    //   to: '/empleados'
    // },
    // {
    //   label: 'Proyectos',
    //   icon: 'pi pi-folder',
    //   to: '/proyectos'
    // },
    // {
    //   label: 'Asignación de Proyectos',
    //   icon: 'pi pi-file',
    //   to: '/contratos'
    // }
  ])
</script>

<style scoped>
  .sidebar {
    position: fixed;
    left: 0;
    top: 60px;
    bottom: 0;
    width: 250px;
    background: white;
    border-right: 1px solid #e2e8f0;
    transition: transform 0.3s ease;
    z-index: 998;
    overflow-y: auto;
  }

  .sidebar-hidden {
    transform: translateX(-100%);
  }

  .sidebar-logo {
    padding: 2rem;
    text-align: center;
    border-bottom: 1px solid #e2e8f0;
  }

  .sidebar-menu {
    border: none;
    width: 100%;
  }

  :deep(.p-menu) {
    border: none;
  }

  :deep(.p-menuitem-link) {
    padding: 1rem 1.5rem;
    color: #64748b;
    transition: all 0.2s;
    border-radius: 0;
    border-left: 3px solid transparent;
  }

  :deep(.p-menuitem-link:hover) {
    background-color: #f1f5f9;
    color: #2563eb;
  }

  :deep(.p-menuitem-link.router-link-active) {
    background-color: #eff6ff;
    color: #2563eb;
    border-left-color: #2563eb;
    font-weight: 600;
  }
</style>