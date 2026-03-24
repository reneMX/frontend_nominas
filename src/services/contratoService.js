import api from './api'

export default {
    getAll() {
        return api.get('/contratos-proyecto')
    },

    getById(id) {
        return api.get(`/contratos-proyecto/${id}`)
    },

    getByEmpleado(empleadoId) {
        return api.get(`/contratos-proyecto/empleado/${empleadoId}`)
    },

    getByProyecto(proyectoId) {
        return api.get(`/contratos-proyecto/proyecto/${proyectoId}`)
    },

    create(contrato) {
        return api.post('/contratos-proyecto', contrato)
    },

    update(id, contrato) {
        return api.put(`/contratos-proyecto/${id}`, contrato)
    },

    delete(id) {
        return api.delete(`/contratos-proyecto/${id}`)
    }
}