import { defineStore } from 'pinia'
import proyectoService from '@/services/proyectoService'

export const useProyectoStore = defineStore('proyecto', {
    state: () => ({
        proyectos: [],
        loading: false,
        error: null
    }),

    getters: {
        proyectosActivos: (state) => {
            return state.proyectos.filter(p =>
                p.estatus === 'PLANEACION' ||
                p.estatus === 'EJECUCION'
            )
        }
    },

    actions: {
        async fetchProyectos() {
            this.loading = true
            this.error = null
            try {
                const response = await proyectoService.getAll()
                this.proyectos = response.data
            } catch (error) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        },

        async createProyecto(proyecto) {
            this.loading = true
            try {
                const response = await proyectoService.create(proyecto)
                this.proyectos.push(response.data)
                return response.data
            } catch (error) {
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateProyecto(id, proyecto) {
            this.loading = true
            try {
                const response = await proyectoService.update(id, proyecto)
                const index = this.proyectos.findIndex(p => p.id === id)
                if (index !== -1) {
                    this.proyectos[index] = response.data
                }
                return response.data
            } catch (error) {
                throw error
            } finally {
                this.loading = false
            }
        },

        async deleteProyecto(id) {
            this.loading = true
            try {
                await proyectoService.delete(id)
                this.proyectos = this.proyectos.filter(p => p.id !== id)
            } catch (error) {
                throw error
            } finally {
                this.loading = false
            }
        }
    }
})