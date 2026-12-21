import api from '../lib/api';

/**
 * Campañas de estados (historias de Instagram y Facebook).
 * Todas las peticiones van al prefijo /api/v1/admin/estados.
 */
const estadosService = {
  listar: async () => (await api.get('/admin/estados')).data.data,
  fotos: async () => (await api.get('/admin/estados/fotos')).data.data,
  historial: async () => (await api.get('/admin/estados/historial')).data.data,
  crear: async (datos) => (await api.post('/admin/estados', datos)).data.data,
  actualizar: async (id, datos) => (await api.put(`/admin/estados/${id}`, datos)).data.data,
  eliminar: async (id) => (await api.delete(`/admin/estados/${id}`)).data,
};

export default estadosService;
