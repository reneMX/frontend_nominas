import { defineStore } from 'pinia'
import empleadoService from '@/services/empleadoService'

export const useEmpleadoStore = defineStore('empleado', {
    state: () => ({
        empleados: [],
        loading: false,
        error: null
    }),

    getters: {
        empleadosActivos: (state) => {
            return state.empleados.filter(emp => emp.estatus === 'ACTIVO')
        },

        totalEmpleados: (state) => state.empleados.length
    },

    actions: {
        async fetchEmpleados() {
            this.loading = true
            this.error = null
            try {
                const response = await empleadoService.getAll()
                this.empleados = response.data
            } catch (error) {
                this.error = error.message
                console.error('Error al obtener empleados:', error)
                throw error
            } finally {
                this.loading = false
            }
        },

        async createEmpleado(empleado) {
            this.loading = true
            try {
                const response = await empleadoService.create(empleado)
                this.empleados.push(response.data)
                return response.data
            } catch (error) {
                console.error('Error al crear empleado:', error)
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateEmpleado(id, empleado) {
            this.loading = true
            try {
                const response = await empleadoService.update(id, empleado)

                const index = this.empleados.findIndex(emp => emp.id === id)
                if (index !== -1) {
                    this.empleados[index] = response.data
                }

                return response.data
            } catch (error) {
                console.error('Error al actualizar empleado:', error)
                throw error
            } finally {
                this.loading = false
            }
        },

        async deleteEmpleado(id) {
            this.loading = true
            try {
                await empleadoService.delete(id)
                this.empleados = this.empleados.filter(emp => emp.id !== id)
            } catch (error) {
                console.error('Error al eliminar empleado:', error)
                throw error
            } finally {
                this.loading = false
            }
        }
    }
})