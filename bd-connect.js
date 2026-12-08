/* Barrio Digital · Doña Estela · conexión única al Supabase central.
   Sólo utiliza llave publishable y JWT de la sesión autenticada. */
window.BD = (() => {
  'use strict';
  const cfg = window.BD_CONFIG;
  const BASE = cfg.supabaseUrl.replace(/\/$/, '');
  let BIZ = null;
  const TIMEOUT = 12000;
  const SESSION_KEY = 'bd_estela_central_session_v16';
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

  async function consumeAuthLink() {
    const hashParams = new URLSearchParams(String(location.hash || '').replace(/^#/, ''));
    const queryParams = new URLSearchParams(location.search);
    const params = hashParams.has('access_token') ? hashParams : queryParams;
    const accessToken = params.get('access_token');
    const refreshToken = params.get('refresh_token');

    if (params.get('error') || hashParams.get('error')) {
      const message = params.get('error_description') || hashParams.get('error_description') || 'El enlace de acceso ya venció o no es válido.';
      history.replaceState(history.state, '', location.pathname);
      throw Error(decodeURIComponent(message.replace(/\+/g, ' ')));
    }
    if (!accessToken || !refreshToken) return null;

    const expiresIn = Number(params.get('expires_in') || 3600);
    session = {
      access_token: accessToken,
      refresh_token: refreshToken,
      expires_at: Date.now() + expiresIn * 1000
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));

    const type = params.get('type') || queryParams.get('auth') || 'invite';
    history.replaceState(history.state, '', location.pathname);
    return type;
  }

  async function updatePassword(password) {
    if (!session?.access_token) throw Error('Abre primero el enlace seguro que recibiste por correo.');
    if (String(password || '').length < 8) throw Error('La contraseña debe tener al menos 8 caracteres.');
    await call('/auth/v1/user', {
      method: 'PUT',
      body: JSON.stringify({ password: String(password) })
    });
    const user = await identity();
    return roleFor(user);
  }

  async function listEmployees(includeInactive = true) {
    return rpc('bd_listar_empleados', {
      p_negocio_id: BIZ,
      p_incluir_inactivos: Boolean(includeInactive)
    });
  }

  async function employeeCatalog() {
    return rpc('bd_empleados_catalogos', { p_negocio_id: BIZ });
  }

  async function employeePermissions(userId) {
    return rpc('bd_consultar_permisos_empleado', {
      p_negocio_id: BIZ,
      p_usuario_id: userId
    });
  }

  async function setEmployeePermission(userId, permissionId, allowed) {
    return rpc('bd_cambiar_permiso_empleado', {
      p_negocio_id: BIZ,
      p_usuario_id: userId,
      p_permiso_id: permissionId,
      p_conceder: Boolean(allowed)
    });
  }

  async function setEmployeeStatus(userId, status) {
    return rpc('bd_cambiar_estado_empleado', {
      p_negocio_id: BIZ,
      p_usuario_id: userId,
      p_estado: status
    });
  }

  async function inviteEmployee(employee) {
    return call('/functions/v1/bd-negocio-invitar-empleado', {
      method: 'POST',
      body: JSON.stringify({ ...employee, negocio_id: BIZ })
    });
  }

  async function roleFor(user) {
    if (!user?.id) throw Error('No se pudo verificar la identidad.');

    // El negocio se resuelve desde las membresías activas del usuario autenticado.
    // Nunca se confía en un UUID fijo guardado dentro de la APK o del repositorio.
    const businesses = await rpc('bd_mis_negocios');
    if (!Array.isArray(businesses) || businesses.length === 0) {
      BIZ = null;
      throw Error('Esta cuenta todavía no tiene un negocio activo asignado por Barrio Administración.');
    }

    const requestedBusiness = new URLSearchParams(location.search).get('negocio');
    let selected = null;

    if (requestedBusiness) {
      selected = businesses.find(item => item.negocio_id === requestedBusiness) || null;
      if (!selected) {
        BIZ = null;
        throw Error('La cuenta no tiene autorización para el negocio solicitado.');
      }
    } else if (businesses.length === 1) {
      selected = businesses[0];
    } else {
      BIZ = null;
      throw Error('Esta cuenta tiene acceso a varios negocios. Abre el acceso asignado por Barrio Administración.');
    }

    BIZ = selected.negocio_id;
    const result = await rpc('bd_negocio_identidad', { p_negocio_id: BIZ });

    if (!result?.verified || result.user !== user.id) {
      BIZ = null;
      throw Error('El servidor no confirmó la membresía activa del negocio.');
    }

    return {
      ...result,
      negocioId: BIZ,
      negocioNombre: selected.nombre_comercial,
      catalogoSlug: selected.catalogo_slug || null
    };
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
    BIZ = null;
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

  async function signedImageUrl(path) {
    const safePath = String(path || '').split('/').map(encodeURIComponent).join('/');
    const response = await fetch(BASE + '/storage/v1/object/sign/bd-catalogos/' + safePath, {
      method: 'POST',
      headers: {
        apikey: cfg.publishableKey,
        Authorization: 'Bearer ' + session.access_token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ expiresIn: 3600 }),
      cache: 'no-store'
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.signedURL) return '';
    return result.signedURL.startsWith('http://') || result.signedURL.startsWith('https://')
      ? result.signedURL
      : BASE + '/storage/v1' + result.signedURL;
  }

  async function getCatalogAdmin() {
    if (!BIZ) throw Error('Primero valida la membresía del negocio.');
    const panel = await rpc('bd_catalogo_obtener_panel', { p_negocio_id: BIZ });
    for (const product of (panel?.productos || [])) {
      const images = Array.isArray(product.imagenes) ? product.imagenes : [];
      const main = images.find(item => item.es_principal) || images[0];
      product.imagen_url = main?.ruta_storage ? await signedImageUrl(main.ruta_storage) : '';
    }
    return panel;
  }

  async function uploadProductImage(productId, file, altText = '') {
    if (!BIZ || !session?.access_token) throw Error('Primero valida la membresía del negocio.');
    if (!productId) throw Error('Guarda primero el producto.');
    if (!(file instanceof File)) throw Error('Selecciona una fotografía.');
    const allowed = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
    const ext = allowed[file.type];
    if (!ext) throw Error('La fotografía debe ser JPG, PNG o WEBP.');
    if (file.size > 8 * 1024 * 1024) throw Error('La fotografía supera el límite de 8 MB.');
    const path = BIZ + '/' + productId + '/' + crypto.randomUUID() + '.' + ext;
    const upload = await fetch(BASE + '/storage/v1/object/bd-catalogos/' + path.split('/').map(encodeURIComponent).join('/'), {
      method: 'POST',
      headers: {
        apikey: cfg.publishableKey,
        Authorization: 'Bearer ' + session.access_token,
        'Content-Type': file.type,
        'x-upsert': 'false'
      },
      body: file,
      cache: 'no-store'
    });
    const uploaded = await upload.json().catch(() => ({}));
    if (!upload.ok) throw Error(uploaded.message || uploaded.error || 'No se pudo subir la fotografía.');
    try {
      await rpc('bd_catalogo_imagen_registrar', {
        p_negocio_id: BIZ,
        p_producto_id: productId,
        p_ruta_storage: path,
        p_texto_alternativo: altText,
        p_es_principal: true
      });
    } catch (error) {
      await fetch(BASE + '/storage/v1/object/bd-catalogos/' + path.split('/').map(encodeURIComponent).join('/'), {
        method: 'DELETE',
        headers: { apikey: cfg.publishableKey, Authorization: 'Bearer ' + session.access_token }
      }).catch(() => {});
      throw error;
    }
    return await signedImageUrl(path);
  }

  async function patchProduct(p) {
    if (!BIZ) throw Error('Primero valida la membresía del negocio.');
    if (!p?.name?.trim()) throw Error('Escribe el nombre del producto.');

    let categoryId = p.categoryId || null;
    if (!categoryId && p.cat?.trim()) {
      const categories = await rpc('bd_catalogo_obtener_panel', { p_negocio_id: BIZ });
      const existing = (categories?.categorias || []).find(
        item => String(item.nombre).trim().toLowerCase() === p.cat.trim().toLowerCase()
      );
      categoryId = existing?.id || await rpc('bd_catalogo_guardar_categoria', {
        p_negocio_id: BIZ,
        p_categoria_id: null,
        p_datos: { nombre: p.cat.trim(), orden: 0 }
      });
    }

    const productId = await rpc('bd_catalogo_guardar_producto', {
      p_negocio_id: BIZ,
      p_producto_id: p.remoteId || null,
      p_datos: {
        nombre: p.name.trim(),
        categoria_id: categoryId,
        descripcion: p.description || '',
        precio: p.price ?? 0,
        unidad_medida: 'pieza'
      }
    });

    await rpc('bd_catalogo_producto_estado', {
      p_negocio_id: BIZ,
      p_producto_id: productId,
      p_estado: p.active ? 'activo' : 'inactivo'
    });

    p.remoteId = productId;
    p.categoryId = categoryId;
    return productId;
  }

  async function getTables() { return rpc('bd_mesas_listar', { p_negocio_id: BIZ }); }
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
    const redirect = new URL(cfg.publicMenuUrl);
    redirect.searchParams.set('auth', 'recovery');
    return call('/auth/v1/recover', {
      method: 'POST',
      body: JSON.stringify({ email: String(email || '').trim().toLowerCase(), redirect_to: redirect.toString() })
    });
  }

  return {
    cfg, identity, consumeAuthLink, updatePassword, signIn, signOut, patchProduct, resetPassword, roleFor,
    getCatalogAdmin, uploadProductImage, getTables, openTable, newTable, placeTableOrder, chargeTable,
    getCashState, getCashAccounts, openCash, registerCashMovement,
    cutCash, createCashOrder, chargeAccount,
    listEmployees, employeeCatalog, employeePermissions,
    setEmployeePermission, setEmployeeStatus, inviteEmployee
  };
})();
