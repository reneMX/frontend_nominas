import api from './api'

export default {
    getAll() {
        return api.get('/periodos')
    },

    getById(id) {
        return api.get(`/periodos/${id}`)
    },

    getActivo() {
        return api.get('/periodos/activo')
    },

    create(periodo) {
        return api.post('/periodos', periodo)
    },
    cerrar(id, cerradoPor = 'Admin') {
        return api.put(`/periodos/${id}/cerrar`, {
            cerradoPor: cerradoPor,
            forzarCierre: false,
            observaciones: null
        })
    },

    abrir(id) {
        return api.put(`/periodos/${id}/abrir`)
    }
}