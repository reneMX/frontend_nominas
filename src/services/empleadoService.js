import api from './api'

export default {
    // GET /api/empleados
    getAll() {
        return api.get('/empleados')
    },

    // GET /api/empleados/{id}
    getById(id) {
        return api.get(`/empleados/${id}`)
    },

    // GET /api/empleados/activos
    getActivos() {
        return api.get('/empleados/activos')
    },

    // GET /api/empleados/rfc/{rfc}
    getByRfc(rfc) {
        return api.get(`/empleados/rfc/${rfc}`)
    },

    // POST /api/empleados
    create(empleado) {
        return api.post('/empleados', empleado)
    },

    // PUT /api/empleados/{id}
    update(id, empleado) {
        return api.put(`/empleados/${id}`, empleado)
    },

    // DELETE /api/empleados/{id}
    delete(id) {
        return api.delete(`/empleados/${id}`)
    }
}