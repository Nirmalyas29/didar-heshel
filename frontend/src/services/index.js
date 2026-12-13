/*
 * Service layer — one module per backend resource, all built on `apiClient`.
 * Example once the Node.js API exists:
 *
 *   // services/menuService.js
 *   import { apiClient } from './apiClient'
 *   export const menuService = {
 *     list: (params) => apiClient.get('/menu-items', { params }),
 *     get: (id) => apiClient.get(`/menu-items/${id}`),
 *   }
 */
export { apiClient, ApiError } from './apiClient'
