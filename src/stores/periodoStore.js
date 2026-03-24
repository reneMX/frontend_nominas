import { defineStore } from 'pinia'
import periodoService from '@/services/periodoService'

export const usePeriodoStore = defineStore('periodo', {
    state: () => ({
        periodos: [],
        periodoActivo: null,
        loading: false,
        error: null
    }),

    getters: {
        periodosAbiertos: (state) => {
            return state.periodos.filter(p => p.estatus === 'ABIERTO')
        },
        periodosCerrados: (state) => {
            return state.periodos.filter(p => p.estatus === 'CERRADO')
        }
    },

    actions: {
        async fetchPeriodos() {
            this.loading = true
            try {
                const response = await periodoService.getAll()
                this.periodos = response.data
            } catch (error) {
                this.error = error.message
                console.error('Error al obtener períodos:', error)
            } finally {
                this.loading = false
            }
        },

        async fetchPeriodoActivo() {
            this.loading = true
            try {
                const response = await periodoService.getActivo()
                this.periodoActivo = response.data
            } catch (error) {
                this.periodoActivo = null
                console.log('No hay período activo')
            } finally {
                this.loading = false
            }
        },

        async crearPeriodo(periodo) {
            this.loading = true
            try {
                const response = await periodoService.create(periodo)
                await this.fetchPeriodos() // ✅ Recargar lista completa
                await this.fetchPeriodoActivo() // ✅ Actualizar período activo
                return response.data
            } catch (error) {
                throw error
            } finally {
                this.loading = false
            }
        },

        // ✅ CORREGIDO: Pasar cerradoPor al service
        async cerrarPeriodo(id, cerradoPor = 'Admin') {
            this.loading = true
            try {
                const response = await periodoService.cerrar(id, cerradoPor)
                await this.fetchPeriodos() // ✅ Recargar lista
                await this.fetchPeriodoActivo() // ✅ Actualizar activo
                return response.data
            } catch (error) {
                throw error
            } finally {
                this.loading = false
            }
        },

        async abrirPeriodo(id) {
            this.loading = true
            try {
                const response = await periodoService.abrir(id)
                await this.fetchPeriodos()
                await this.fetchPeriodoActivo()
                return response.data
            } catch (error) {
                throw error
            } finally {
                this.loading = false
            }
        }
    }
})