/* Barrio Digital · Doña Estela · conexión única al Supabase central.
   Sólo utiliza llave publishable y JWT de la sesión autenticada. */
window.BD = (() => {
  'use strict';
  const cfg = window.BD_CONFIG;
  const BASE = cfg.supabaseUrl.replace(/\/$/, '');
  const BIZ = cfg.negocioId;
  const TIMEOUT = 12000;
  const SESSION_KEY = 'bd_estela_central_session_v15';
  let session = null;
  try { session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null'); }
  catch (_e) { session = null; }

  async function refreshSessionIfNeeded() {
    if (!session?.refresh_token || (session.expires_at || 0) > Date.now() + 45000) return;
    const res = await fetch(BASE + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      headers: { apikey: cfg.publishableKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: session.refresh_token }),
      cache: 'no-store'
    });
    const next = await res.json().catch(() => ({}));
    if (!res.ok || !next.access_token) {
      session = null;
      sessionStorage.removeItem(SESSION_KEY);
      throw Error('Sesión vencida. Vuelve a iniciar sesión.');
    }
    session = {
      access_token: next.access_token,
      refresh_token: next.refresh_token,
      expires_at: Date.now() + (next.expires_in || 3600) * 1000
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  async function call(path, options = {}) {
    if (session?.refresh_token && !path.startsWith('/auth/v1/token')) await refreshSessionIfNeeded();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT);
    const headers = {
      apikey: cfg.publishableKey,
      'Content-Type': 'application/json',
      ...options.headers
    };
    if (session?.access_token) headers.Authorization = 'Bearer ' + session.access_token;
    try {
      const res = await fetch(BASE + path, {
        ...options, headers, signal: controller.signal, cache: 'no-store'
      });
      const raw = await res.text();
      let data = null;
      try { data = raw ? JSON.parse(raw) : null; } catch (_e) { data = raw; }
      if (!res.ok) {
        throw Error(typeof data === 'object'
          ? (data?.msg || data?.message || data?.error_description || data?.error || 'HTTP ' + res.status)
          : 'HTTP ' + res.status);
      }
      return data;
    } finally { clearTimeout(timer); }
  }

  async function rpc(name, payload = {}) {
    if (!session?.access_token) throw Error('Inicia sesión con Supabase antes de operar.');
    return call('/rest/v1/rpc/' + name, { method: 'POST', body: JSON.stringify(payload) });
  }

  async function identity() {
    if (!session?.access_token) return null;
    return call('/auth/v1/user');
  }

  async function roleFor(user) {
    if (!user?.id) throw Error('No se pudo verificar la identidad.');
    const result = await rpc('bd_negocio_identidad', { p_negocio_id: BIZ });
    if (!result?.verified || result.user !== user.id) {
      throw Error('El servidor no confirmó los permisos de Doña Estela.');
    }
    return result;
  }

  async function signIn(email, password) {
    const identifier = String(email || '').trim().toLowerCase();
    if (!identifier.includes('@')) throw Error('Escribe el correo autorizado de Supabase.');
    session = null;
    try { sessionStorage.removeItem(SESSION_KEY); } catch (_e) {}
    const auth = await call('/auth/v1/token?grant_type=password', {
      method: 'POST',
      body: JSON.stringify({ email: identifier, password })
    });
    session = {
      access_token: auth.access_token,
      refresh_token: auth.refresh_token,
      expires_at: Date.now() + (auth.expires_in || 3600) * 1000
    };
    try {
      const user = await identity();
      const role = await roleFor(user);
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return role;
    } catch (e) {
      await signOut();
      throw e;
    }
  }

  async function signOut() {
    const token = session?.access_token;
    session = null;
    try { sessionStorage.removeItem(SESSION_KEY); } catch (_e) {}
    if (token) {
      try {
        await fetch(BASE + '/auth/v1/logout', {
          method: 'POST',
          headers: { apikey: cfg.publishableKey, Authorization: 'Bearer ' + token }
        });
      } catch (_e) {}
    }
  }

  async function patchProduct(p) {
    if (!p?.remoteId || !p?.categoryId) {
      throw Error('No se pudo identificar el producto y su categoría central.');
    }
    await rpc('bd_catalogo_guardar_producto', {
      p_negocio_id: BIZ,
      p_producto_id: p.remoteId,
      p_datos: {
        nombre: p.name,
        categoria_id: p.categoryId,
        descripcion: p.description || '',
        precio: p.price ?? 0,
        unidad_medida: 'pieza'
      }
    });
    return rpc('bd_catalogo_producto_estado', {
      p_negocio_id: BIZ,
      p_producto_id: p.remoteId,
      p_estado: p.active ? 'activo' : 'inactivo'
    });
  }


  async function getCatalogPanel() { return rpc('bd_catalogo_obtener_panel', { p_negocio_id: BIZ }); }
  async function getPromotionImages() { return rpc('bd_catalogo_promociones_imagenes', { p_negocio_id: BIZ }); }
  async function saveCatalogProduct(id, data) { return rpc('bd_catalogo_guardar_producto', { p_negocio_id: BIZ, p_producto_id: id || null, p_datos: data }); }
  async function setCatalogProductState(id, state) { return rpc('bd_catalogo_producto_estado', { p_negocio_id: BIZ, p_producto_id: id, p_estado: state }); }
  async function setCatalogProductPublished(id, published) { return rpc('bd_catalogo_producto_publicacion', { p_negocio_id: BIZ, p_producto_id: id, p_publicado: Boolean(published) }); }
  async function savePromotion(id, data) { return rpc('bd_catalogo_promocion_guardar', { p_negocio_id: BIZ, p_promocion_id: id || null, p_datos: data }); }
  async function setPromotionState(id, state) { return rpc('bd_catalogo_promocion_estado', { p_negocio_id: BIZ, p_promocion_id: id, p_estado: state }); }
  async function signCatalogImage(path) {
    const safePath = String(path || '').split('/').map(encodeURIComponent).join('/');
    const signed = await call('/storage/v1/object/sign/bd-catalogos/' + safePath, { method: 'POST', body: JSON.stringify({ expiresIn: 3600 }) });
    return signed.signedURL?.startsWith('http') ? signed.signedURL : BASE + '/storage/v1' + signed.signedURL;
  }
  async function prepareCatalogImage(file) {
    if (!file) throw Error('Selecciona una fotografía.');
    if (['image/jpeg','image/png','image/webp'].includes(file.type) && file.size <= 8 * 1024 * 1024) return file;
    if (typeof createImageBitmap !== 'function') throw Error('La fotografía supera 8 MB o no es compatible. Usa JPG, PNG o WebP.');
    let bitmap;
    try { bitmap = await createImageBitmap(file); }
    catch (_e) { throw Error('No se pudo leer esta fotografía. En iPhone, elige una imagen JPG o cambia la cámara a formato compatible.'); }
    const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d', { alpha: false });
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.82));
    if (!blob || blob.size > 8 * 1024 * 1024) throw Error('No se pudo reducir la fotografía al tamaño permitido.');
    return new File([blob], 'fotografia.jpg', { type: 'image/jpeg' });
  }
  async function uploadCatalogImage(productId, file, alt = '') {
    file = await prepareCatalogImage(file);
    const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
    const path = BIZ + '/' + productId + '/' + crypto.randomUUID() + '.' + ext;
    const safePath = path.split('/').map(encodeURIComponent).join('/');
    await call('/storage/v1/object/bd-catalogos/' + safePath, { method: 'POST', body: file, headers: { 'Content-Type': file.type, 'x-upsert': 'true' } });
    await rpc('bd_catalogo_imagen_registrar', { p_negocio_id: BIZ, p_producto_id: productId, p_ruta_storage: path, p_texto_alternativo: alt || null, p_es_principal: true });
    return { path, url: await signCatalogImage(path) };
  }
  async function uploadPromotionImage(promotionId, productId, file) {
    if (!file || !['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) throw Error('Usa una foto JPG, PNG o WebP de máximo 8 MB.');
    const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
    const path = BIZ + '/' + productId + '/promociones/' + promotionId + '/' + crypto.randomUUID() + '.' + ext;
    const safePath = path.split('/').map(encodeURIComponent).join('/');
    await call('/storage/v1/object/bd-catalogos/' + safePath, { method: 'POST', body: file, headers: { 'Content-Type': file.type, 'x-upsert': 'true' } });
    await rpc('bd_catalogo_promocion_imagen_guardar', { p_negocio_id: BIZ, p_promocion_id: promotionId, p_producto_id: productId, p_ruta_storage: path });
    return { path, url: await signCatalogImage(path) };
  }

  async function getTables() { return rpc('bd_mesas_listar', { p_negocio_id: BIZ }); }
  async function getQrTables() { return rpc('bd_mesas_qr_listar', { p_negocio_id: BIZ }); }
  async function createQrTableOrder(token, items, operationId, notes = '') { return call('/rest/v1/rpc/bd_qr_pedido_crear', { method: 'POST', body: JSON.stringify({ p_qr_token: token, p_items: items.map(x => ({ id: x.remoteId || x.id, qty: x.qty, obs: x.obs || '', promo_id: x.promoId || x.flashId || null })), p_operacion_id: operationId, p_notas: notes || null }) }); }
  async function getReports(from, to) { return rpc('bd_reportes_resumen', { p_negocio_id: BIZ, p_desde: from, p_hasta: to }); }
  async function getKitchenInventory() { return rpc('bd_insumos_listar', { p_negocio_id: BIZ }); }
  async function saveIngredient(id, data) { return rpc('bd_insumo_guardar', { p_negocio_id: BIZ, p_insumo_id: id || null, p_datos: data }); }
  async function moveIngredient(id, type, quantity, reason, reference) { return rpc('bd_insumo_movimiento', { p_negocio_id: BIZ, p_insumo_id: id, p_tipo: type, p_cantidad: quantity, p_motivo: reason || null, p_referencia: reference || null }); }
  async function saveRecipe(productId, details, notes) { return rpc('bd_receta_guardar', { p_negocio_id: BIZ, p_producto_id: productId, p_detalles: details, p_notas: notes || null }); }
  async function requestTableBill(number) { return rpc('bd_mesa_solicitar_cuenta', { p_negocio_id: BIZ, p_numero: number }); }
  async function openTable(number) { return rpc('bd_mesa_abrir', { p_negocio_id: BIZ, p_numero: number }); }
  async function newTable(name) { return rpc('bd_mesa_agregar', { p_negocio_id: BIZ, p_nombre: name || null }); }

  async function placeTableOrder(number, items, operationId) {
    return rpc('bd_mesa_pedido_agregar', {
      p_negocio_id: BIZ,
      p_numero: number,
      p_items: items.map(x => ({ id: x.remoteId || x.id, qty: x.qty, obs: x.obs || '' })),
      p_operacion_id: operationId
    });
  }

  async function chargeTable(accountId, method, operationId, reference = '') {
    return rpc('bd_cuenta_cobrar', {
      p_negocio_id: BIZ,
      p_cuenta_id: accountId, p_metodo: method,
      p_operacion_id: operationId, p_referencia: reference
    });
  }

  async function getInventoryProducts() { return rpc('bd_listar_productos', { p_negocio_id: BIZ }); }
  async function getInventoryMovements() { return rpc('bd_listar_movimientos_inventario', { p_negocio_id: BIZ }); }
  async function registerInventoryMovement(productId, type, quantity, reason, reference) {
    return rpc('bd_registrar_movimiento_inventario', { p_negocio_id: BIZ, p_producto_id: productId, p_tipo: type, p_cantidad: quantity, p_motivo: reason || null, p_referencia: reference || null });
  }

  async function getEmployees(includeInactive = true) { return rpc('bd_listar_empleados', { p_negocio_id: BIZ, p_incluir_inactivos: includeInactive }); }
  async function getEmployeeCatalogs() { return rpc('bd_empleados_catalogos', { p_negocio_id: BIZ }); }
  async function getAvailableRoles() { return rpc('bd_listar_roles_disponibles', { p_negocio_id: BIZ }); }
  async function getEmployeePermissions(userId) { return rpc('bd_consultar_permisos_empleado', { p_negocio_id: BIZ, p_usuario_id: userId }); }
  async function setEmployeePermission(userId, permissionId, granted) { return rpc('bd_cambiar_permiso_empleado', { p_negocio_id: BIZ, p_usuario_id: userId, p_permiso_id: permissionId, p_conceder: granted }); }
  async function setEmployeeStatus(userId, status) { return rpc('bd_cambiar_estado_empleado', { p_negocio_id: BIZ, p_usuario_id: userId, p_estado: status }); }
  async function updateEmployeeProfile(userId, position, notes) {
    return rpc('bd_editar_ficha_empleado', { p_negocio_id: BIZ, p_usuario_id: userId, p_nombre: null, p_telefono: null, p_puesto: position || null, p_notas: notes || null });
  }
  async function inviteEmployee(payload) {
    return call('/functions/v1/bd-negocio-invitar-empleado', { method: 'POST', body: JSON.stringify(payload) });
  }
  async function completeInvitePassword(password) {
    const params = new URLSearchParams(String(location.hash || '').replace(/^#/, ''));
    const access = params.get('access_token');
    const refresh = params.get('refresh_token');
    if (!access || !refresh || params.get('type') !== 'invite') throw Error('El enlace de invitación no contiene una sesión válida.');
    session = { access_token: access, refresh_token: refresh, expires_at: Date.now() + Number(params.get('expires_in') || 3600) * 1000 };
    try {
      await call('/auth/v1/user', { method: 'PUT', body: JSON.stringify({ password }) });
      const user = await identity();
      const role = await roleFor(user);
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      history.replaceState(history.state, '', location.pathname);
      return role;
    } catch (error) {
      session = null;
      try { sessionStorage.removeItem(SESSION_KEY); } catch (_e) {}
      throw error;
    }
  }

  async function getCashState() { return rpc('bd_caja_estado', { p_negocio_id: BIZ }); }
  async function getCashAccounts() { return rpc('bd_caja_cuentas_abiertas', { p_negocio_id: BIZ }); }

  async function openCash(amount, operationId) {
    return rpc('bd_caja_abrir', { p_negocio_id: BIZ, p_fondo: amount, p_operacion_id: operationId });
  }

  async function registerCashMovement(cashId, type, amount, concept, operationId) {
    return rpc('bd_caja_movimiento', {
      p_negocio_id: BIZ, p_caja_id: cashId, p_tipo: type, p_monto: amount,
      p_concepto: concept, p_operacion_id: operationId
    });
  }

  async function cutCash(cashId, counted, operationId) {
    return rpc('bd_caja_cortar', {
      p_negocio_id: BIZ, p_caja_id: cashId, p_efectivo_contado: counted, p_operacion_id: operationId
    });
  }

  async function createCashOrder(type, name, phone, address, notes, items, operationId) {
    return rpc('bd_pedido_crear', {
      p_negocio_id: BIZ, p_tipo: type, p_nombre_cliente: name, p_telefono: phone || null,
      p_direccion: address || null, p_notas: notes || null,
      p_items: items.map(x => ({ id: x.remoteId || x.id, qty: x.qty, obs: x.obs || '' })),
      p_operacion_id: operationId
    });
  }

  async function chargeAccount(accountId, method, operationId, reference = '') {
    return rpc('bd_cuenta_cobrar', {
      p_negocio_id: BIZ, p_cuenta_id: accountId, p_metodo: method,
      p_operacion_id: operationId, p_referencia: reference
    });
  }

  async function resetPassword(email) {
    return call('/auth/v1/recover', {
      method: 'POST', body: JSON.stringify({ email, redirect_to: cfg.publicMenuUrl })
    });
  }

  return {
    cfg, identity, signIn, signOut, patchProduct, resetPassword, roleFor,
    getCatalogPanel, getPromotionImages, saveCatalogProduct, setCatalogProductState, setCatalogProductPublished, savePromotion, setPromotionState, signCatalogImage, uploadCatalogImage, uploadPromotionImage,
    getTables, getQrTables, createQrTableOrder, getReports, getKitchenInventory, saveIngredient, moveIngredient, saveRecipe, openTable, newTable, placeTableOrder, requestTableBill, chargeTable,
    getInventoryProducts, getInventoryMovements, registerInventoryMovement,
    getEmployees, getEmployeeCatalogs, getAvailableRoles, getEmployeePermissions,
    setEmployeePermission, setEmployeeStatus, updateEmployeeProfile, inviteEmployee, completeInvitePassword,
    getCashState, getCashAccounts, openCash, registerCashMovement,
    cutCash, createCashOrder, chargeAccount
  };
})();
