import { createRouter, createWebHistory } from 'vue-router'

const routes = [
    {
        path: '/',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue')
    },
    {
        path: '/admin-empleados',
        name: 'AdminEmpleados',
        component: () => import('@/views/admin/AdminEmpleados.vue')
    },
    {
        path: '/gestion-nominas',
        name: 'GestionNominas',
        component: () => import('@/views/nominas/GestionNominas.vue')
    }
    // {
    //     path: '/empleados',
    //     name: 'Empleados',
    //     component: () => import('@/views/empleados/EmpleadosIndex.vue')
    // },
    // {
    //     path: '/proyectos',
    //     name: 'Proyectos',
    //     component: () => import('@/views/proyectos/ProyectosIndex.vue')
    // },
    // {
    //     path: '/contratos',
    //     name: 'Contratos',
    //     component: () => import('@/views/contratos/ContratosIndex.vue')
    // }

]

const router = createRouter({
    history: createWebHistory(),
    routes
})

export default router