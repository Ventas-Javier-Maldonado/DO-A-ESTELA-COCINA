/* Barrio Digital · Doña Estela
   El menú público se alimenta exclusivamente del catálogo central publicado.
   No se muestran productos locales/de demostración si el servidor falla o el catálogo está en borrador. */
(async function initBarrioDigital(){
  const API_URL = window.BD_CONFIG.supabaseUrl + "/functions/v1/bd-catalogo-publico";
  const CATALOG_SLUG = new URLSearchParams(location.search).get("catalogo") || window.BD_CONFIG.catalogoSlug || "";

  if (!CATALOG_SLUG) {
    window.BD_CATALOGO_ESTADO = "requiere enlace de catálogo";
    console.info("El catálogo se abre con el enlace generado al dar de alta el negocio en Barrio Administración.");
    return;
  }

  // Conservar las rutas de fotografías locales aprobadas mientras el catálogo se alimenta del servidor.
  const localProducts = new Map((data.products || []).map(product => [product.name, product]));

  // Cerrar inmediatamente la antigua fuente local: nunca mostrar productos no autorizados.
  data.products = [];
  data.flashPromos = [];
  window.BD_CATALOGO_ESTADO = "cargando";
  if (s.view === "menu") render();

  try {
    const response = await fetch(API_URL + "?slug=" + encodeURIComponent(CATALOG_SLUG), {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store"
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok || result.ok !== true) {
      window.BD_CATALOGO_ESTADO = "no publicado";
      console.info("Doña Estela: el catálogo central no está publicado o no está disponible.");
      if (s.view === "menu") render();
      return;
    }

    const categories = Array.isArray(result.categorias) ? result.categorias : [];
    window.BD_CATEGORIAS = categories.map(category => ({ id: category.id, nombre: category.nombre }));
    const categoryNames = new Map(categories.map(category => [category.id, category.nombre]));
    const products = Array.isArray(result.productos) ? result.productos : [];

    data.products = products.map((item, index) => {
      const images = Array.isArray(item.imagenes) ? item.imagenes : [];
      const mainImage = images.find(image => image.es_principal) || images[0] || null;
      return {
        id: index + 1,
        remoteId: item.id,
        categoryId: item.categoria_id,
        cat: categoryNames.get(item.categoria_id) || item.categoria_nombre || "Productos",
        name: item.nombre,
        price: item.precio == null || Number(item.precio) <= 0 ? null : Number(item.precio),
        description: item.descripcion || "",
        image: localProducts.get(item.nombre)?.image || "",
        imagen_url: mainImage?.url || "",
        active: true,
        available: item.precio != null && Number(item.precio) > 0,
        published: true
      };
    });

    data.flashPromos = [];
    window.BD_CATALOGO_ESTADO = "conectado";
    window.BD_CATALOGO_NOMBRE = result.catalogo?.nombre || result.negocio?.nombre || "Doña Estela";
    window.BD_CATALOGO_MOSTRAR_PRECIOS = result.catalogo?.mostrar_precios === true;

    if (s.view === "menu") render();
  } catch (error) {
    data.products = [];
    data.flashPromos = [];
    window.BD_CATALOGO_ESTADO = "sin conexión";
    console.error("Barrio Digital: no se pudo cargar el catálogo público.", error);
    if (s.view === "menu") render();
  }
})();
