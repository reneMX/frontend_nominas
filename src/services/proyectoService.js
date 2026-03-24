import api from './api'

export default {
    getAll() {
        return api.get('/proyectos')
    },

    getById(id) {
        return api.get(`/proyectos/${id}`)
    },

    getActivos() {
        return api.get('/proyectos/activos')
    },

    create(proyecto) {
        return api.post('/proyectos', proyecto)
    },

    update(id, proyecto) {
        return api.put(`/proyectos/${id}`, proyecto)
    },

    delete(id) {
        return api.delete(`/proyectos/${id}`)
    }
}