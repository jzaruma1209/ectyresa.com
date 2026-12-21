import api from '../lib/api';
import apiCache from '../utils/apiCache';

/**
 * Servicio de administración.
 * Todas las peticiones al prefijo /api/v1/admin
 * El token JWT se inyecta automáticamente por el interceptor de api.js
 */
const adminService = {

  // ──────────────────────────────────────────
  // DASHBOARD
  // ──────────────────────────────────────────
  getDashboard: async () => {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  // ──────────────────────────────────────────
  // CHATBOT (solo lectura, vía n8n)
  // ──────────────────────────────────────────
  getChatbotAceite: async () => {
    const response = await api.get('/admin/chatbot/aceite');
    return response.data;
  },

  // Cambia el interruptor (apagado | prueba | real) y el tope diario de avisos de aceite
  guardarAjustesAceite: async ({ modo, tope_diario }) => {
    const response = await api.put('/admin/chatbot/aceite/ajustes', { modo, tope_diario });
    return response.data;
  },

  // Gestión de clientes y cambios de aceite (escribe en las hojas a través de n8n)
  agregarClienteAceite: async ({ whatsapp, nombre, correo }) => {
    const response = await api.post('/admin/chatbot/aceite/clientes', { whatsapp, nombre, correo });
    return response.data;
  },

  editarClienteAceite: async ({ whatsapp, nombre, correo }) => {
    const response = await api.patch('/admin/chatbot/aceite/clientes', { whatsapp, nombre, correo });
    return response.data;
  },

  // estado: 'ACTIVO' | 'DADO_DE_BAJA'
  estadoClienteAceite: async ({ whatsapp, estado }) => {
    const response = await api.patch('/admin/chatbot/aceite/clientes/estado', { whatsapp, estado });
    return response.data;
  },

  agregarCambioAceite: async (datos) => {
    const response = await api.post('/admin/chatbot/aceite/cambios', datos);
    return response.data;
  },

  // estado: 'VIGENTE' | 'CERRADO'
  estadoCambioAceite: async ({ id, estado }) => {
    const response = await api.patch('/admin/chatbot/aceite/cambios/estado', { id, estado });
    return response.data;
  },

  // ──────────────────────────────────────────
  // PEDIDOS
  // ──────────────────────────────────────────
  getPedidos: async (params = {}) => {
    const response = await api.get('/admin/pedidos', { params });
    return response.data;
  },

  getPedidoById: async (id) => {
    const response = await api.get(`/admin/pedidos/${id}`);
    return response.data;
  },

  updateEstadoPedido: async (id, estado) => {
    const response = await api.patch(`/admin/pedidos/${id}/estado`, { estado });
    return response.data;
  },

  // ──────────────────────────────────────────
  // CLIENTES
  // ──────────────────────────────────────────
  getClientes: async (params = {}) => {
    const response = await api.get('/admin/clientes', { params });
    return response.data;
  },

  getClienteById: async (id) => {
    const response = await api.get(`/admin/clientes/${id}`);
    return response.data;
  },

  toggleClienteStatus: async (id) => {
    const response = await api.patch(`/admin/clientes/${id}/toggle`);
    return response.data;
  },

  getClientePedidos: async (id) => {
    const response = await api.get(`/admin/clientes/${id}/pedidos`);
    return response.data;
  },

  // Restablece la contraseña de un cliente; pide la contraseña del administrador como confirmación
  resetClientePassword: async (id, passwordAdmin, passwordNueva) => {
    const response = await api.patch(`/admin/clientes/${id}/password`, { passwordAdmin, passwordNueva });
    return response.data;
  },

  // ──────────────────────────────────────────
  // PRODUCTOS (todos los tipos: llantas, baterías, accesorios…)
  // ──────────────────────────────────────────
  getProductos: async (params = {}) => {
    const response = await api.get('/admin/productos', { params });
    return response.data;
  },

  getProducto: async (id) => {
    const response = await api.get(`/admin/productos/${id}`);
    return response.data;
  },

  /**
   * Crea o edita un producto con sus fotos en una sola petición (multipart).
   * @param {object} datos  campos del producto (se envían como JSON en el campo "datos")
   * @param {File[]} imagenes  fotos nuevas (máx 5 en total, lo valida también el backend)
   */
  guardarProducto: async (id, datos, imagenes = []) => {
    const formData = new FormData();
    formData.append('datos', JSON.stringify(datos));
    imagenes.forEach((archivo) => formData.append('imagenes', archivo));
    const config = {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 90000,
    };
    const response = id
      ? await api.put(`/admin/productos/${id}`, formData, config)
      : await api.post('/admin/productos', formData, config);
    // Al volver al catálogo, reflejar la selección de destacados recién guardada.
    apiCache.invalidateByPrefix('all-products:');
    apiCache.invalidate('featured-products');
    if (id) apiCache.invalidate(`product:${id}`);
    return response.data;
  },

  cambiarEstadoProducto: async (id, activo) => {
    const response = await api.patch(`/admin/productos/${id}/estado`, { activo });
    return response.data;
  },

  // Borrado lógico: el producto deja de mostrarse en la tienda
  desactivarProducto: async (id) => {
    const response = await api.delete(`/admin/productos/${id}`);
    return response.data;
  },

  updateStock: async (id, stock) => {
    const response = await api.patch(`/admin/productos/${id}/stock`, { stock });
    return response.data;
  },

  // ──────────────────────────────────────────
  // REPORTES
  // ──────────────────────────────────────────
  getReporteVentas: async (periodo = 'mes') => {
    const response = await api.get('/admin/reportes/ventas', { params: { periodo } });
    return response.data;
  },

  getProductosTop: async () => {
    const response = await api.get('/admin/reportes/productos-top');
    return response.data;
  },

  getStatsCarritos: async () => {
    const response = await api.get('/admin/stats/carritos');
    return response.data;
  },
};

export default adminService;
