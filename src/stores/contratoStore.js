import { defineStore } from 'pinia'
import contratoService from '@/services/contratoService'

export const useContratoStore = defineStore('contrato', {
    state: () => ({
        contratos: [],
        loading: false,
        error: null
    }),

    actions: {
        async fetchContratos() {
            this.loading = true
            try {
                const response = await contratoService.getAll()
                this.contratos = response.data
            } catch (error) {
                this.error = error.message
                throw error
            } finally {
                this.loading = false
            }
        },

        async createContrato(contrato) {
            this.loading = true
            try {
                const response = await contratoService.create(contrato)
                this.contratos.push(response.data)
                return response.data
            } catch (error) {
                throw error
            } finally {
                this.loading = false
            }
        },

        async updateContrato(id, contrato) {
            this.loading = true
            try {
                const response = await contratoService.update(id, contrato)
                const index = this.contratos.findIndex(c => c.id === id)
                if (index !== -1) {
                    this.contratos[index] = response.data
                }
                return response.data
            } catch (error) {
                throw error
            } finally {
                this.loading = false
            }
        },

        async deleteContrato(id) {
            this.loading = true
            try {
                await contratoService.delete(id)
                this.contratos = this.contratos.filter(c => c.id !== id)
            } catch (error) {
                throw error
            } finally {
                this.loading = false
            }
        }
    }
})