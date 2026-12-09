/* Barrio Digital · Doña Estela · prototipo local con persistencia localStorage.
   NO es autenticación ni base de datos de producción. */
const seed=[
['Desayunos','Chilaquiles rojos',60,'chilaquiles','Salsa roja, crema y queso'],['Desayunos','Chilaquiles con huevo o pollo',80,'chilaquiles','Elige proteína'],['Desayunos','Omelette',80,'omelette','Preparado al momento'],['Desayunos','Huevos revueltos',80,'huevos_revueltos','Jamón, salchicha, chorizo, tocino o mexicana'],['Desayunos','Huevos estrellados (2)',80,'huevos_estrellados','Dos piezas'],['Desayunos','Desayuno completo',100,'desayuno_completo','Fruta y café de olla o agua fresca'],
['Comidas','Platillo del día',100,'platillo_dia','Guiso, sopa, 2 complementos, agua y tortillas'],['Comidas','Enchiladas (4)',80,'enchiladas','Cuatro piezas'],['Comidas','Sopes (3)',70,'sopes','Tres piezas'],['Comidas','Flautas (4)',80,'flautas','Cuatro piezas'],['Comidas','Tostada de pollo o pierna',35,'tostada','Una pieza'],
['Cocina económica','Guiso pollo o cerdo (2 personas)',90,'guiso_pollo','Incluye sopa de cortesía'],['Cocina económica','Guiso pollo o cerdo (4 personas)',180,'guiso_pollo','Incluye sopa de cortesía'],['Cocina económica','Guiso de res (2 personas)',120,'guiso_res','Incluye sopa de cortesía'],['Cocina económica','Guiso de res (4 personas)',220,'guiso_res','Incluye sopa de cortesía'],['Cocina económica','Arroz o espagueti chico',40,'arroz_espagueti','Complemento'],['Cocina económica','Arroz o espagueti grande',80,'arroz_espagueti','Complemento'],
['Tortas','Consentida',50,'torta','Pierna guisada'],['Tortas','Chicken Torta',50,'torta_pollo','Pollo desmenuzado'],['Tortas','Jamonísima',50,'torta_jamon','Jamón y queso amarillo'],['Tortas','Tres sabores',null,'torta_jamon','Precio por confirmar'],['Tortas','Huevona',50,'torta_huevo','Frijoles y huevos'],['Tortas','Chilanga',50,'torta_chilanga','Chilaquiles rojos y frijoles'],['Tortas','Chilanga plus',65,'torta_chilanga','Milanesa, chilaquiles y frijoles'],
['Bebidas','Jarra de agua fresca',40,'agua_jamaica','Sabor del día'],['Bebidas','Café de olla',30,'cafe','Con canela'],['Bebidas','Jugo de naranja',40,'jugo_naranja','Natural'],['Bebidas','Jugo de zanahoria',40,'jugo_zanahoria','Natural'],['Bebidas','Jugo combinado',40,'jugo_combinado','Natural'],['Bebidas','Jugo verde',50,'jugo_verde','Natural'],['Bebidas','Chocomilk',45,'chocomilk','Frío'],['Bebidas','Licuado de fresa',50,'licuado_fresa','Frío'],['Bebidas','Refresco 500 ml',30,'refresco','Variedad según existencia'],['Bebidas','Refresco 600 ml',40,'refresco','Variedad según existencia'],
['Pozole y menudo','Pozole',null,'pozole','Viernes a domingo, 2–8 p. m.; precio por confirmar'],['Pozole y menudo','Menudo',null,'menudo','Domingo, 7 a. m.–2 p. m.; precio por confirmar']
];
const defaults={products:seed.map((x,i)=>({id:i+1,cat:x[0],name:x[1],price:x[2],image:x[3],description:x[4],active:true})),tables:Array.from({length:9},(_,i)=>({id:i+1,number:i+1,name:'',location:'',open:false,items:[],adjust:0})),orders:[],events:[],settings:{name:'Doña Estela',address:'',phone:'3111023245',facebook:'',instagram:'',tiktok:'',baseUrl:''},users:[{username:'admin-demo',role:'Administrador',permissions:['*']}],nextFolio:1};
const safeStorage={get(){try{return localStorage.getItem('de_v2')}catch(e){return null}},set(value){try{localStorage.setItem('de_v2',value)}catch(e){console.warn('No se pudo guardar localmente:',e)}}};
let data;try{data=JSON.parse(safeStorage.get())||JSON.parse(JSON.stringify(defaults))}catch(e){data=JSON.parse(JSON.stringify(defaults))}
if(!data||!Array.isArray(data.products)||!Array.isArray(data.tables)){data=JSON.parse(JSON.stringify(defaults))}
// Migración visual V3: actualizar fotografías ilustrativas de productos preexistentes,
// sin sobrescribir imágenes personalizadas ni cambios de precio.
const imageV3 = {"Chilaquiles rojos": "chilaquiles", "Chilaquiles con huevo o pollo": "chilaquiles", "Omelette": "omelette", "Huevos revueltos": "huevos_revueltos", "Huevos estrellados (2)": "huevos_estrellados", "Desayuno completo": "desayuno_completo", "Platillo del día": "platillo_dia", "Enchiladas (4)": "enchiladas", "Sopes (3)": "sopes", "Flautas (4)": "flautas", "Tostada de pollo o pierna": "tostada", "Guiso pollo o cerdo (2 personas)": "guiso_pollo", "Guiso pollo o cerdo (4 personas)": "guiso_pollo", "Guiso de res (2 personas)": "guiso_res", "Guiso de res (4 personas)": "guiso_res", "Arroz o espagueti chico": "arroz_espagueti", "Arroz o espagueti grande": "arroz_espagueti", "Consentida": "torta", "Chicken Torta": "torta_pollo", "Jamonísima": "torta_jamon", "Tres sabores": "torta_jamon", "Huevona": "torta_huevo", "Chilanga": "torta_chilanga", "Chilanga plus": "torta_chilanga", "Jarra de agua fresca": "agua_jamaica", "Café de olla": "cafe", "Jugo de naranja": "jugo_naranja", "Jugo de zanahoria": "jugo_zanahoria", "Jugo combinado": "jugo_combinado", "Jugo verde": "jugo_verde", "Chocomilk": "chocomilk", "Licuado de fresa": "licuado_fresa", "Refresco 500 ml": "refresco", "Refresco 600 ml": "refresco", "Pozole": "pozole", "Menudo": "menudo"};
if(!data.visualV3){ for(const p of data.products){const desired=imageV3[p.name];if(desired && ['chilaquiles','omelette','enchiladas','torta','agua','cafe'].includes(p.image))p.image=desired;}data.visualV3=true;safeStorage.set(JSON.stringify(data));}

// V4: fotografía independiente por ficha. Conserva imágenes personalizadas del administrador.
const imageV4 = {"Chilaquiles rojos": "platillo_01", "Chilaquiles con huevo o pollo": "platillo_02", "Omelette": "platillo_03", "Huevos revueltos": "platillo_04", "Huevos estrellados (2)": "platillo_05", "Desayuno completo": "platillo_06", "Platillo del día": "platillo_07", "Enchiladas (4)": "platillo_08", "Sopes (3)": "platillo_09", "Flautas (4)": "platillo_10", "Tostada de pollo o pierna": "platillo_11", "Guiso pollo o cerdo (2 personas)": "platillo_12", "Guiso pollo o cerdo (4 personas)": "platillo_13", "Guiso de res (2 personas)": "platillo_14", "Guiso de res (4 personas)": "platillo_15", "Arroz o espagueti chico": "platillo_16", "Arroz o espagueti grande": "platillo_17", "Consentida": "platillo_18", "Chicken Torta": "platillo_19", "Jamonísima": "platillo_20", "Tres sabores": "platillo_21", "Huevona": "platillo_22", "Chilanga": "platillo_23", "Chilanga plus": "platillo_24", "Jarra de agua fresca": "platillo_25", "Café de olla": "platillo_26", "Jugo de naranja": "platillo_27", "Jugo de zanahoria": "platillo_28", "Jugo combinado": "platillo_29", "Jugo verde": "platillo_30", "Chocomilk": "platillo_31", "Licuado de fresa": "platillo_32", "Refresco 500 ml": "platillo_33", "Refresco 600 ml": "platillo_34", "Pozole": "platillo_35", "Menudo": "platillo_36"};
if(!data.visualV4){for(const p of data.products){if(imageV4[p.name] && !String(p.image||'').startsWith('personalizada_')) p.image=imageV4[p.name];}data.visualV4=true;safeStorage.set(JSON.stringify(data));}
if(!Array.isArray(data.flashPromos))data.flashPromos=[];

// V23 · El menú nunca inicia con productos de demostración ni datos locales antiguos.
// bd-init.js cargará exclusivamente los productos autorizados por el catálogo público central.
data.products = [];
data.flashPromos = [];
const s={cartOpen:false,view:'menu',category:'Todas',expanded:null,cart:[],service:'mesa',table:1,selected:1,adminTab:'inicio',employees:[],employeeRoles:[],employeePermissions:[],employeeSelected:null,employeePermissionsLoadedFor:null,employeeLoading:false,employeeLoaded:false,employeeError:'',employeeSearch:'',employeeFormOpen:false,employeeEditOpen:false,employeePermissionLoading:false,employeePermissionError:'',employeeSaving:false,staffRole:null,staffUser:null,menuOpen:false,loginRole:'',notice:'',draft:[],orderDetail:null,pay:null,permissionRole:'Cajera',showPassword:false,authVerified:false,authPerms:[],demoPreview:false,syncStatus:'pending',syncError:'',lastSyncAt:null,cashPanel:'home',cashSession:null,cashSummary:null,cashOrders:[],cashSearch:'',cashSyncStatus:'pending',cashSyncError:'',cashCutReport:null,cashPrintData:null,cashOrderMode:null,pendingCashOpenOp:null,pendingCashMovementOp:null,pendingCashCutOp:null,pendingCashOrderOp:null,localImportOps:{},cashSubmitting:false,cashSecondaryOpen:false,inventoryProducts:[],inventoryMovements:[],ingredients:[],ingredientMovements:[],recipes:[],kitchenProducts:[],recipeNotes:'',inventoryTab:'insumos',ingredientEditing:null,recipeProduct:'',recipeDraft:[],inventoryLoading:false,inventoryError:'',inventoryLoaded:false,catalogData:null,catalogLoading:false,catalogError:'',catalogTab:'productos',catalogSelectedProduct:null,catalogImageUrls:{},promoImageUrls:{},catalogSaving:false,qrTables:[],qrLoaded:false,qrError:'',reportData:null,reportFrom:'',reportTo:'',reportLoading:false,reportError:'',orderRemote:false};
if(new URLSearchParams(location.search).get('auth')==='invite')s.view='invitePassword';
const qrParams=new URLSearchParams(location.search);const qrTableNumber=qrParams.get('mesa');s.qrToken=qrParams.get('qr')||'';if(qrTableNumber&&Number.isInteger(Number(qrTableNumber))){s.table=Number(qrTableNumber);s.service='mesa'}
const $=q=>document.querySelector(q), esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),money=x=>'$'+Number(x||0).toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:2}), save=()=>safeStorage.set(JSON.stringify(data));
function note(x){s.notice=x;render()}function log(x){data.events.unshift({time:new Date().toLocaleString('es-MX'),text:x});data.events=data.events.slice(0,250);save()}
function table(n){return data.tables.find(t=>t.number===Number(n))}function total(items){return items.reduce((v,x)=>v+(x.gift?0:x.price*x.qty),0)}function bill(t){return Math.max(0,total(t.items)-(t.adjust||0))}
function photo(p){if(p.imagen_url&&/^https:\/\/[^\s"'<>]+$/i.test(p.imagen_url))return esc(p.imagen_url);return 'assets/'+(p.image||'enchiladas')+'.webp'}function product(id){return data.products.find(p=>p.id===Number(id))}
// V21 · Navegación de pantallas compatible con Atrás de Chrome y Android.
let bdNavReady=false, bdNavRestoring=false;
function bdScreenSnapshot(){return {view:s.view,adminTab:s.adminTab,loginRole:s.loginRole,selected:s.selected,pay:s.pay,cashPanel:s.cashPanel,cartOpen:s.cartOpen,orderReturnView:s.orderReturnView,step:0};}
function bdScreenKey(x){return [x.view,x.view==='admin'?x.adminTab:'',x.view==='caja'?(x.cashPanel||'home')+':'+(x.pay?.type||'')+':'+(x.pay?.id||''):'',x.cartOpen?'carrito':''].join('|');}
function bdRecordNavigation(){
  const snapshot=bdScreenSnapshot();
  if(!bdNavReady){
    history.replaceState({...history.state,__bdPage:snapshot},'',location.href);
    bdNavReady=true;return;
  }
  if(bdNavRestoring)return;
  const prior=history.state?.__bdPage;
  snapshot.step=(prior?.step||0)+(bdScreenKey(prior||{})!==bdScreenKey(snapshot)?1:0);
  if(bdScreenKey(prior||{})!==bdScreenKey(snapshot)){history.pushState({...history.state,__bdPage:snapshot},'',location.href);}
  else history.replaceState({...history.state,__bdPage:snapshot},'',location.href);
}
function bdHome(){return s.staffRole==='Administrador'?'admin':s.staffRole==='Cajera'?'caja':s.staffRole==='Mesera'?'mesera':'menu'}
function backNav(){
  if(s.view==='mesera'&&s.draft.length&&s.orderReturnView){
    if(!confirm('Tienes consumos sin enviar. ¿Quieres salir de esta pantalla?'))return;
  }
  if(history.state?.__bdPage?.step>0){history.back();return;}
  // Contingencia de acceso directo sin historial previo.
  if(s.cartOpen){s.cartOpen=false;render();return;}
  if(s.pay){s.pay=null;s.cashPanel='home';render();return;}
  if(s.view==='caja'&&s.cashPanel!=='home'){s.cashPanel='home';render();return;}
  if(s.view==='admin'&&s.adminTab!=='inicio'){s.adminTab='inicio';render();return;}
  const target=s.orderReturnView||((s.view==='mesera'&&s.staffRole==='Cajera')?'caja':(s.view==='mesera'&&s.staffRole==='Administrador')?'admin':'menu');
  s.orderReturnView=null;s.view=target;render();void syncNow();
}
window.addEventListener('popstate',e=>{
  bdNavRestoring=true;
  try{
    const page=e.state?.__bdPage;
    if(page){
      const target=page.view==='login'&&s.authVerified?'menu':page.view;
      const protectedView=['mesera','caja','admin'].includes(target);
      s.view=protectedView&&(!s.authVerified||!allowedView(target))?'menu':target;
      s.adminTab=page.adminTab||'inicio';s.loginRole=page.loginRole||'';
      s.pay=page.pay||null;s.cashPanel=page.cashPanel||'home';s.cartOpen=Boolean(page.cartOpen);s.orderReturnView=page.orderReturnView||null;
      if(Number.isInteger(Number(page.selected))&&table(Number(page.selected)))s.selected=Number(page.selected);
    }else{s.view='menu';s.pay=null;s.orderReturnView=null;}
    s.menuOpen=false;
    if(s.view!=='caja'){s.pay=null;s.cashPanel='home';}
    if(s.view!=='mesera')s.orderReturnView=null;
    render();
  }finally{bdNavRestoring=false;}
  if(s.authVerified)void syncNow();
});
function navBackBar(){
  if(s.view==='menu')return '';
  const label=s.view==='mesera'?(s.orderReturnView==='caja'||s.staffRole==='Cajera'?'Volver a Caja':s.orderReturnView==='admin'||s.staffRole==='Administrador'?'Volver al Administrador':'Volver'):
    s.view==='login'?'Volver al menú':s.view==='checkout'?'Volver al menú':s.view==='sent'?'Volver al menú':'Volver al menú';
  return `<div class="bd-return-bar"><button type="button" onclick="backNav()" aria-label="${label}">← ${label}</button></div>`;
}
function renderHeader(){const customer=s.view==='menu';return `<header class="top ${customer?'top-customer':''}"><div class="header-brand"><small>${s.staffRole?'PERSONAL · '+esc(s.staffRole.toUpperCase()):'COCINA ECONÓMICA'}</small>${customer?'':`<h1>Doña Estela</h1><p>${s.staffRole?'Panel de '+esc(s.staffRole):'Sabor casero, como en casa'}</p>`}</div><button class="hamb" onclick="toggleMenu()" aria-label="Abrir menú">☰</button></header>${s.menuOpen?`<div class="dropdown">${['Menú','Catálogos','Mesera','Mesas','Caja','Administrador','Inventario','Reportes','QR de mesas'].map((x,i)=>`<button onclick="go('${['menu','catalogos','mesera','mesas','caja','admin','inventario','reportes','qr'][i]}')">${x}</button>`).join('')}${s.view==='caja'?`<hr class="divider"><button onclick="cashNavigate('opening')">Abrir caja</button><button onclick="cashNavigate('cut')">Corte de caja</button><button onclick="cashNavigate('movement')">Movimientos de caja</button>`:''}${s.staffRole?'<hr class="divider"><button onclick="logout()">Cerrar sesión</button>':''}</div>`:''}`}
function toggleMenu(){s.menuOpen=!s.menuOpen;render()}function go(v){s.menuOpen=false;if(v==='menu'){s.view='menu';render();return}if(!s.staffRole){s.loginRole=v;s.view='login';render();return}if(!allowedView(v)){note('Este usuario no tiene permiso para esta pantalla');return}s.view=v;if(v==='caja')s.cashPanel='home';render();if(['mesas','caja','admin'].includes(v))void syncNow();if(v==='catalogos')void loadCatalog();if(v==='inventario')void loadInventory();if(v==='reportes')void loadReports();if(v==='qr')void loadQrTables();if(v==='admin')void loadAdminData();}
function allowedView(v){if(!s.authVerified)return false;if(s.staffRole==='Administrador')return true;if(v==='caja')return s.authPerms.includes('caja.ver')&&s.authPerms.includes('ventas.crear');if(v==='mesera')return s.authPerms.some(x=>['mesas.ver','mesas.gestionar','pedidos.gestionar'].includes(x));if(v==='mesas')return s.authPerms.includes('mesas.ver')||s.authPerms.includes('pedidos.gestionar');if(v==='catalogos')return s.authPerms.some(x=>['catalogos.ver','catalogos.editar','catalogos.publicar','promociones.ver','promociones.gestionar'].includes(x));if(v==='inventario')return s.authPerms.some(x=>['inventario.ver','inventario.editar','inventario.movimientos'].includes(x));if(v==='reportes')return s.authPerms.includes('reportes.ver');if(v==='qr')return s.authPerms.includes('mesas.gestionar');return false}
async function login(){
  const username=$('#username')?.value.trim(),password=$('#password')?.value;
  if(!username||!password)return note('Escribe usuario y contraseña.');
  if(!window.BD)return note('No está disponible la conexión con Supabase.');
  const button=document.querySelector('.login .primary');
  if(button){button.disabled=true;button.textContent='Verificando acceso…'}
  try{
    const role=await BD.signIn(username,password);
    s.staffRole=role.role;
    s.staffUser=username;
    s.authVerified=true;
    s.authPerms=role.permissions;
    s.demoPreview=false;
    s.view=role.role==='Administrador'?'admin':role.role==='Cajera'?'caja':'mesera';
    s.cashPanel='home';s.cashSession=null;s.cashOrders=[];
    resetSharedTablesView();
    s.notice='Acceso autenticado. Consultando mesas compartidas en Supabase.';
    render();
    void syncNow();
    if(s.view==='admin')void loadAdminData();
  }catch(e){note('No se pudo ingresar: '+(e?.message||'verifica tu contraseña de Supabase'))}
  finally{if(button?.isConnected){button.disabled=false;button.textContent='Ingresar'}}
}
function logout(){if(window.BD)BD.signOut();s.staffRole=null;s.staffUser=null;s.authVerified=false;s.authPerms=[];s.demoPreview=false;s.view='menu';s.menuOpen=false;resetSharedTablesView();render()}
function loginView(){return `<div class="card login"><h2>Acceso del personal</h2><p class="muted">${esc(({mesera:'Mesera',caja:'Caja',admin:'Administrador'})[s.loginRole]||'Personal')}</p><label>Usuario</label><input id="username" autocomplete="username" placeholder="correo autorizado de Supabase"><label>Contraseña</label><div class="inline"><input id="password" type="${s.showPassword?'text':'password'}" autocomplete="current-password" onkeydown="if(event.key==='Enter')login()"><button onclick="s.showPassword=!s.showPassword;document.querySelector('#password').type=s.showPassword?'text':'password'" aria-label="Mostrar u ocultar contraseña">◉</button></div><button class="primary" onclick="login()">Ingresar</button><p class="muted">Utiliza la contraseña que estableciste para este usuario en Supabase.</p></div>`}
function categories(){let cats=[...new Set(data.products.filter(x=>x.active).map(x=>x.cat))];let catImage={'Desayunos':1,'Comidas':2,'Cocina económica':2,'Tortas':3,'Bebidas':4,'Pozole y menudo':5,'Postres':6};return `<nav class="catstrip" aria-label="Categorías del menú"><button class="cat-all ${s.category==='Todas'?'active':''}" onclick="category('Todas')"><span>Ver todo<br>el menú</span></button>${cats.map(c=>`<button class="${s.category===c?'active':''}" onclick="category('${esc(c)}')"><img src="assets/categoria_${catImage[c]||1}.webp" alt=""><span>${esc(c)}</span></button>`).join('')}</nav>`}
function category(x){s.category=x;s.expanded=null;render()}function expand(id){s.expanded=s.expanded===id?null:id;render()}
function addCart(id){let p=product(id);if(p.price===null)return note('Precio pendiente de confirmar.');let q=Math.max(1,Math.min(99,Number($('#qty'+id)?.value)||1)),obs=$('#obs'+id)?.value||'';s.cart.push({id:p.id,remoteId:p.remoteId,name:p.name,price:p.price,qty:q,obs,origin:s.orderReturnView==='caja'?'Caja':'Cliente QR',sent:false});if(s.orderReturnView==='caja'&&!s.cashSubmitting)s.pendingCashOrderOp=null;s.expanded=null;render()}
function removeCart(i){s.cart.splice(i,1);if(s.orderReturnView==='caja'&&!s.cashSubmitting)s.pendingCashOrderOp=null;render()}function dishRows(mode){return data.products.filter(p=>p.active&&(s.category==='Todas'||p.cat===s.category)).map(p=>dishCard(p,mode)).join('')}
function menu(){
  const cats = [...new Set(data.products.filter(p => p.active).map(p => p.cat))];
  const hasProducts = cats.length > 0;
  const sections = s.category === 'Todas' ? cats : [s.category];
  const categoryTools = hasProducts
    ? `<div class="all-menu-tools">
        <button onclick="category('Todas')">Ver todo el menú</button>
        ${cats.map(c => `<button class="${s.category===c?'selected':''}" onclick="category('${esc(c)}')">${esc(c)}</button>`).join('')}
      </div>`
    : '';
  const catalogContent = hasProducts
    ? sections.map(c => `<section class="menu-category ${c==='Bebidas'?'beverages-category':''}" id="menu-${esc(c)}">
        <h2>${esc(c)}</h2>
        <div class="list">${data.products.filter(p => p.active && p.cat === c).map(p => c === 'Bebidas' ? beverageRow(p) : dishCard(p,'menu')).join('')}</div>
      </section>`).join('')
    : `<div class="card" role="status"><p>El menú todavía no está disponible. Estamos preparando el catálogo de Doña Estela.</p></div>`;
  const cartButton = hasProducts
    ? `<button class="cart-float" onclick="openCart()" aria-label="Abrir mi pedido">
        <span class="cart-title">Mi pedido</span>
        <b class="cart-count">${s.cart.reduce((a,x)=>a+x.qty,0)}</b>
        <small class="cart-total">${money(total(s.cart))}</small>
      </button>`
    : '';

  return `<section class="section customer">
    <div class="approved-hero">
      <img src="assets/PORTADA_OFICIAL_APROBADA.webp" alt="Portada aprobada de Doña Estela Cocina Económica">
      <div class="hero-links">${['Desayunos','Comidas','Tortas','Bebidas','Pozole','Menudo'].map(x => `<button aria-label="Ver ${x}" title="Ver ${x}" onclick="category('${x==='Pozole'||x==='Menudo'?'Pozole y menudo':x}');document.getElementById('products-start')?.scrollIntoView({behavior:'smooth'})"></button>`).join('')}</div>
    </div>
    ${flashCustomer()}
    <div id="products-start" class="menu-day-heading">${hasProducts ? 'Nuestro Menú' : 'Nuestro menú estará disponible pronto'}</div>
    ${categoryTools}
    ${catalogContent}
    ${cartButton}
    ${s.cartOpen ? cartDrawer() : ''}
    ${footer()}
  </section>`;
}
function openCart(){s.cartOpen=true;render()}function closeCart(){if(s.cartOpen&&history.state?.__bdPage?.step>0){backNav();return;}s.cartOpen=false;render()}
function setCartQty(i,value){const item=s.cart[i];if(!item)return;const n=Math.max(0,Math.min(99,Math.floor(Number(value)||0)));if(n===0)s.cart.splice(i,1);else item.qty=n;if(s.orderReturnView==='caja'&&!s.cashSubmitting)s.pendingCashOrderOp=null;render()}
function cartDrawer(){return `<div class="cart-shade" onclick="closeCart()"></div><aside class="cart-panel" role="dialog" aria-modal="true" aria-label="Mi pedido"><div class="cart-panel-head"><h2>Mi pedido</h2><button onclick="closeCart()" aria-label="Cerrar">✕</button></div>${s.cart.length?s.cart.map((x,i)=>`<div class="cart-line"><div><b>${esc(x.name)}</b><small>${esc(x.obs)}</small><strong>${money(x.price*x.qty)}</strong></div><div class="cart-quantity"><button onclick="setCartQty(${i},${x.qty-1})">−</button><span>${x.qty}</span><button onclick="setCartQty(${i},${x.qty+1})">+</button><button class="cart-trash" onclick="removeCart(${i})">Eliminar</button></div></div>`).join(''):'<p>Tu carrito está vacío. Selecciona un platillo.</p>'}<div class="cart-bottom"><div class="row"><b>Total</b><b>${money(total(s.cart))}</b></div><button class="primary" ${s.cart.length?'':'disabled'} onclick="s.cartOpen=false;s.view='checkout';render()">Continuar con mi pedido</button></div></aside>`}
// V13: lista compacta de bebidas — exclusivamente en el menú del cliente.
// Reutiliza addCart(id); al no existir campo de cantidad, agrega una unidad.
function beverageRow(p){const available=p.price!==null;return `<article class="beverage-item"><img class="beverage-thumb" src="${photo(p)}" alt="${esc(p.name)}" loading="lazy"><div class="beverage-info"><h3>${esc(p.name)}</h3><strong>${available?money(p.price):'Precio por confirmar'}</strong></div><button class="beverage-add" type="button" onclick="addCart(${p.id})" ${available?'':'disabled'} aria-label="Agregar ${esc(p.name)} al pedido">+ Agregar</button></article>`}
function dishCard(p,mode){const available=p.price!==null;return `<article class="dish dish-complete"><div class="dish-photo"><img src="${photo(p)}" alt="${esc(p.name)}" loading="lazy"></div><div class="dish-content"><div class="dish-title-row"><h3>${esc(p.name)}</h3><strong class="dish-price">${available?money(p.price):'Precio por confirmar'}</strong></div><p class="dish-description">${esc(p.description||'Preparación de nuestra cocina.')}</p><div class="dish-order"><label class="dish-quantity">Cantidad<input id="qty${p.id}" type="number" min="1" max="99" value="1" ${available?'':'disabled'}></label><label class="dish-observations">Indicaciones especiales<textarea id="obs${p.id}" rows="2" placeholder="Ej. sin cebolla, salsa aparte..." ${available?'':'disabled'}></textarea></label><button class="dish-add primary" onclick="${mode==='menu'?`addCart(${p.id})`:`addDraft(${p.id},this)`}" ${available?'':'disabled'}>${available?'+ Agregar al pedido':'No disponible'}</button></div></div></article>`}
function footer(){let z=data.settings;const socialIcon={facebook:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.6 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.5 1.6-1.5H18V3.1c-.3 0-1.4-.1-2.6-.1-2.6 0-4.4 1.6-4.4 4.6v2H8v3.2h3V21z"/></svg>',instagram:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg>',tiktok:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3v11.4a4.4 4.4 0 1 1-4.3-4.4v3a1.4 1.4 0 1 0 1.3 1.4V3h3c.3 2.8 2.2 4.5 5 4.7v3c-2 0-3.6-.6-5-1.9V3z"/></svg>',whatsapp:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.8a8.4 8.4 0 0 1-12.3 7.5L3 20.8l1.6-4.9A8.4 8.4 0 1 1 20.5 11.8z"/><path d="M9 8.2c.2-.3.4-.4.7-.4h.6l1 2.2-.6 1c.6 1.2 1.6 2.1 2.8 2.7l1-.6 2.2 1c0 1.1-.9 1.8-2 1.8-2.7-.3-6.4-3.5-6.5-6.3 0-.5.2-1 .8-1.4z"/></svg>'};const valid=u=>/^https:\/\//i.test(String(u||''));const link=(k,name,url)=>valid(url)?`<a href="${esc(url)}" class="social-icon ${k}" aria-label="${name}" title="${name}" target="_blank" rel="noopener noreferrer">${socialIcon[k]}</a>`:`<span class="social-icon ${k} is-unconfigured" title="${name}: configurar enlace en Administrador" aria-label="${name}: enlace pendiente de configurar">${socialIcon[k]}</span>`;let digits=String(z.phone||'').replace(/\D/g,'');let number=digits.startsWith('52')?digits:'52'+digits;return `<footer class="foot foot-premium"><div class="foot-goldline"></div><div class="foot-inner"><div class="foot-brand"><span class="foot-eyebrow">COCINA ECONÓMICA</span><h2>${esc(z.name)}</h2><span class="foot-tagline">Sabor casero, como en casa</span></div><div class="foot-details"><h3>Contacto y pedidos</h3><p><span aria-hidden="true">✦</span> ${esc(z.phone||'Número por confirmar')}</p><p><span aria-hidden="true">⌖</span> ${esc(z.address||'Domicilio por confirmar')}</p></div><div class="foot-connect"><h3>Síguenos y contáctanos</h3><div class="social" aria-label="Redes sociales">${link('facebook','Facebook',z.facebook)}${link('instagram','Instagram',z.instagram)}${link('tiktok','TikTok',z.tiktok)}${link('whatsapp','WhatsApp',digits?`https://wa.me/${number}`:'')}</div><p class="foot-hint">Haz tu pedido y disfruta nuestros sabores caseros.</p></div></div><div class="foot-bottom"><span>Preparado con cariño para ti</span><span>Gracias por tu preferencia</span></div></footer>`}
function checkout(){const checkoutNote=s.orderReturnView==='caja'?'Pedido de Caja: al enviarlo se registrará en la cuenta compartida.':s.qrToken?'Pedido para Mesa '+s.table+'. Tu consumo llegará directamente a la cuenta de esta mesa.':'Para pedir en mesa, escanea el QR colocado en la mesa. Los pedidos de mostrador y domicilio aún requieren confirmación del establecimiento.';return `<section class="section"><h2>Realizar pedido</h2><p class="muted">${checkoutNote}</p><div class="card">${s.cart.map((x,i)=>`<div class="row orderline"><span>${x.qty} × ${esc(x.name)}<br><small>${esc(x.obs)}</small></span><b>${money(x.qty*x.price)}</b><div class="checkout-qty"><button onclick="setCartQty(${i},${x.qty-1})">−</button><button onclick="setCartQty(${i},${x.qty+1})">+</button><button onclick="removeCart(${i})">×</button></div></div>`).join('')}<hr class="divider"><div class="row"><b>Total</b><b class="price">${money(total(s.cart))}</b></div><label>Tipo de servicio</label><select id="service" onchange="s.service=this.value;if(s.orderReturnView==='caja')s.pendingCashOrderOp=null;render()">${[['mesa','En mesa'],['barra','Barra / mostrador'],['llevar','Para llevar'],['domicilio','A domicilio']].map(([v,l])=>`<option value="${v}" ${s.service===v?'selected':''}>${l}</option>`).join('')}</select>${s.service==='mesa'?(s.qrToken?`<div class="qr-table-confirm">Pedido asociado a <strong>Mesa ${s.table}</strong></div>`:`<p class="notice warn">Para enviar un pedido a una mesa, debes escanear su QR.</p>`):''}<label>Nombre</label><input id="clientName" placeholder="Nombre del cliente"><label>Teléfono</label><input id="clientPhone" type="tel" placeholder="10 dígitos">${s.service==='domicilio'?'<label>Dirección de entrega</label><textarea id="clientAddress" placeholder="Calle, número, colonia, referencias"></textarea>':''}<label>Correo (opcional)</label><input id="clientEmail" type="email"><label>Observaciones generales</label><textarea id="orderNotes" placeholder="Indicaciones para el pedido"></textarea><div class="actions"><button onclick="s.view='menu';render()">Volver</button><button id="checkoutSubmit" class="primary" onclick="submitOrder()">Enviar pedido</button></div></div></section>`}
async function submitOrder(){
  if(!s.cart.length)return;
  const svc=$('#service').value;
  const name=$('#clientName').value.trim();
  const phone=$('#clientPhone').value.trim();
  const addr=$('#clientAddress')?.value.trim()||'';
  const email=$('#clientEmail').value.trim();
  const notes=$('#orderNotes').value.trim();

  if(s.orderReturnView==='caja'&&s.authVerified){
    if(svc==='mesa')return note('Para mesa, utiliza «Registrar en mesa» desde Caja.');
    if(!s.cashSession)return note('Primero debes abrir Caja.');
    if(svc==='domicilio'&&(!name||!phone||!addr))return note('Para domicilio indica nombre, teléfono y dirección.');
    const cashName=name||(svc==='barra'?'Cliente de mostrador':'Cliente para llevar');
    if(!window.BD)return note('No está disponible la conexión con Supabase.');
    if(s.cashSubmitting)return;
    const operationId=s.pendingCashOrderOp||(s.pendingCashOrderOp=newOperationUUID());
    s.cashSubmitting=true;
    const submitBtn=document.querySelector('#checkoutSubmit');
    if(submitBtn){submitBtn.disabled=true;submitBtn.textContent='Registrando pedido…';}
    try{
      const remoteType={barra:'mostrador',llevar:'recoger',domicilio:'domicilio'}[svc];
      const result=await BD.createCashOrder(remoteType,cashName,phone,addr,notes,s.cart,operationId);
      s.pendingCashOrderOp=null;
      s.cart=[];
      s.view='caja';
      s.cashPanel='home';
      s.orderReturnView=null;
      s.cashOrderMode=null;
      await loadCashData(false);
      note('Pedido registrado en Caja · '+(result?.folio||'cuenta recibida'));
    }catch(e){note('No se registró el pedido: '+(e?.message||e));}
    finally{s.cashSubmitting=false;if(submitBtn?.isConnected){submitBtn.disabled=false;submitBtn.textContent='Enviar pedido';}}
    return;
  }

  if(svc!=='mesa'&&(!name||!phone))return note('Indica nombre y teléfono para confirmar el pedido.');
  if(svc==='domicilio'&&!addr)return note('Indica dirección de entrega.');
  if(svc==='mesa'){
    if(!s.qrToken)return note('Para enviar el pedido a una mesa, escanea el QR colocado en esa mesa.');
    if(!window.BD)return note('No está disponible la conexión segura con el menú.');
    const operationId=newOperationUUID();const submitBtn=document.querySelector('#checkoutSubmit');
    if(submitBtn){submitBtn.disabled=true;submitBtn.textContent='Enviando a cocina…';}
    try{const result=await BD.createQrTableOrder(s.qrToken,s.cart,operationId,notes);s.cart=[];s.orderDetail=result?.folio||'Pedido recibido';s.orderRemote=true;s.view='sent';render();}
    catch(e){note('No se pudo enviar el pedido: '+(e?.message||e));}
    finally{if(submitBtn?.isConnected){submitBtn.disabled=false;submitBtn.textContent='Enviar pedido';}}
    return;
  }
  let folio='DE-'+String(data.nextFolio++).padStart(6,'0');
  let items=s.cart.map(x=>({...x,sent:true}));
  if(svc==='mesa'){
    let t=table($('#tableNumber').value);t.open=true;t.items.push(...items);log('Pedido '+folio+' recibido por QR en Mesa '+t.number);
  }else{
    data.orders.unshift({folio,service:svc,items,status:'Por confirmar',name,phone,address:addr,email,notes,created:new Date().toISOString(),paid:false});
    log('Pedido '+folio+' · '+svc);
  }
  items.forEach(item=>{if(item.flashId){const promo=data.flashPromos.find(p=>p.id===item.flashId);if(promo)promo.used=(Number(promo.used)||0)+item.qty;}});
  s.cart=[];save();s.view='sent';s.orderDetail=folio;render();
}
function sent(){return `<section class="card" style="max-width:540px;margin:30px auto;text-align:center"><h2>${s.orderRemote?'¡Pedido recibido!':'Pedido guardado en este dispositivo'}</h2><p>${s.orderRemote?'Tu pedido de Mesa '+s.table+' ya está registrado en la cuenta compartida. El personal lo verá en el sistema.':'Este pedido todavía no se ha enviado al sistema del establecimiento.'}</p><p class="muted">Folio: ${esc(s.orderDetail)}</p><button class="primary" onclick="s.orderRemote=false;s.view='menu';render()">Volver al menú</button></section>`}
function tableButtons(){return `<div class="grid">${data.tables.map(t=>`<button class="tablebtn ${t.open?'open':''} ${t.requestsBill?'requests-bill':''} ${s.selected===t.number?'selected':''}" onclick="selectTable(${t.number})"><b>Mesa ${t.number}</b><br><small>${t.requestsBill?'Solicita cuenta':t.open?'Abierta':'Libre'}</small></button>`).join('')}</div>`}function selectTable(n){s.selected=n;s.draft=[];s.expanded=null;render()}
async function addTable(){
  if(!s.authVerified||!window.BD)return note('Inicia sesión para agregar mesas.');
  try{const number=await BD.newTable($('#newTableName')?.value.trim()||null);s.selected=Number(number);await refreshSharedTables();note('Mesa '+number+' creada en Supabase. QR pendiente de habilitar.');}
  catch(e){note('No se creó la mesa: '+e.message)}
}
async function openTable(){
  if(!s.authVerified||!window.BD)return note('Inicia sesión para abrir esta mesa.');
  try{await BD.openTable(s.selected);}
  catch(e){return note('No se abrió la mesa: '+e.message)}
  try{await refreshSharedTables(true,true);note('Mesa abierta en Supabase.');}
  catch(e){handleSyncError(e);note('Mesa abierta en Supabase; no se pudo actualizar la pantalla. Pulsa «Actualizar mesas».')}
}
// V19 · Confirmación inmediata y control del pedido pendiente ARRIBA de los platillos.
// Sin enviar ni guardar importes por cuenta propia: la RPC valida todo en Supabase.
function newOperationUUID(){
  if(typeof crypto!=='undefined'&&typeof crypto.randomUUID==='function')return crypto.randomUUID();
  if(typeof crypto!=='undefined'&&typeof crypto.getRandomValues==='function'){
    const b=new Uint8Array(16);crypto.getRandomValues(b);b[6]=(b[6]&15)|64;b[8]=(b[8]&63)|128;
    const h=Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
    return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20);
  }
  throw new Error('Este navegador no permite generar identificadores seguros.');
}
function draftPanelBody(){
  const sum=s.draft.reduce((v,x)=>v+Number(x.price)*Number(x.qty),0);
  const list=s.draft.map((x,i)=>`<span class="draft-item">${esc(x.qty)} × ${esc(x.name)} <b>${money(x.price*x.qty)}</b><button type="button" onclick="removeDraft(${i})" aria-label="Quitar ${esc(x.name)} de los nuevos consumos">×</button></span>`).join('');
  return `<div class="draft-bar"><div><b>Nuevo consumo: ${s.draft.length} producto${s.draft.length===1?'':'s'}</b> · <strong>${money(sum)}</strong><small>${s.draft.length?'Pendiente de enviar a Caja':'Selecciona un platillo y pulsa «+ Agregar al pedido»'}</small></div><button class="primary" type="button" onclick="sendDraft()" ${s.draft.length?'':'disabled'}>Enviar nuevos consumos</button></div>${s.draft.length?`<div class="draft-items">${list}</div>`:''}`;
}
function draftStickyBody(){
  if(!s.draft.length)return '';
  const n=s.draft.reduce((v,x)=>v+x.qty,0),sum=s.draft.reduce((v,x)=>v+x.price*x.qty,0);
  return `<div class="draft-sticky-inner" role="status"><span><b>${n} platillo${n===1?'':'s'} agregados</b> · ${money(sum)}</span><button class="primary" type="button" onclick="sendDraft()">Enviar a Caja</button></div>`;
}
function refreshDraftUI(){
  const panel=document.getElementById('draftPanel');if(panel)panel.innerHTML=draftPanelBody();
  const sticky=document.getElementById('draftSticky');if(sticky)sticky.innerHTML=draftStickyBody();
}
function removeDraft(index){
  if(index<0||index>=s.draft.length)return;
  s.draft.splice(index,1);s.pendingDraftOp=null;
  refreshDraftUI();
}
function addDraft(id,button){
  const p=product(id);
  if(!p||p.price===null||!p.active)return note('Este producto no está disponible.');
  const quantity=Number($('#qty'+id)?.value||1);
  if(!Number.isInteger(quantity)||quantity<1||quantity>99)return note('Indica una cantidad entre 1 y 99.');
  const obs=$('#obs'+id)?.value||'';
  s.draft.push({id:p.id,remoteId:p.remoteId,name:p.name,price:p.price,qty:quantity,obs,origin:'Personal',sent:false});
  s.pendingDraftOp=null;
  const panel=document.getElementById('draftPanel');
  if(panel)refreshDraftUI();else render();
  // No volver a dibujar todo el menú: se conservan el scroll y las indicaciones escritas.
  if(button){const original='+ Agregar al pedido';button.textContent='✓ Agregado al consumo';
    setTimeout(()=>{if(button.isConnected)button.textContent=original},1300);}
}
function orderEntryFor(number){
  if(!s.authVerified)return note('Inicia sesión para registrar consumos.');
  s.orderReturnView=s.view==='admin'?'admin':s.view==='mesas'?'mesas':'caja';
  s.selected=Number(number);s.category='Todas';s.draft=[];s.pay=null;s.view='mesera';render();
}
function backFromOrder(){backNav()}
function enterStaffTables(origin){s.orderReturnView=origin;s.pay=null;s.selected=s.selected||1;s.view='mesera';render();void syncNow();}

async function sendDraft(){
  if(s.sendingDraft)return;
  if(!s.draft.length)return note('Agrega un producto.');
  if(!s.authVerified||!window.BD)return note('Inicia sesión para enviar el pedido.');
  const items=structuredClone(s.draft).map(x=>({...x,id:x.remoteId||x.id})),opId=s.pendingDraftOp||(s.pendingDraftOp=newOperationUUID());
  s.sendingDraft=true;
  const panel=document.getElementById('draftPanel');
  const sendBtn=panel?.querySelector('button.primary');
  if(sendBtn){sendBtn.disabled=true;sendBtn.textContent='Enviando…';}const stickySend=document.querySelector('#draftSticky button');if(stickySend){stickySend.disabled=true;stickySend.textContent='Enviando…';}
  try{
    await BD.placeTableOrder(s.selected,items,opId);
    s.draft=[];s.pendingDraftOp=null;
    let refreshed=true;
    try{await refreshSharedTables(false,true);}catch(e){refreshed=false;handleSyncError(e);}
    if(s.orderReturnView){s.view=s.orderReturnView;s.orderReturnView=null;}
    note(refreshed?'Pedido registrado en Supabase. Caja puede consultarlo.':'Pedido registrado en Supabase. Falta actualizar la pantalla de Caja; pulsa «Actualizar mesas».');
  }
  catch(e){note('Pedido NO registrado: '+(e?.message||e));}
  finally{s.sendingDraft=false;}
}
function newTableForm(){return `<details class="card"><summary>+ Agregar mesa / generar QR</summary><p class="muted">Siguiente número: Mesa ${Math.max(...data.tables.map(t=>t.number))+1}</p><label>Ubicación (opcional)</label><input id="newTableLocation" placeholder="Terraza, interior..."><label>Nombre (opcional)</label><input id="newTableName" placeholder="Junto a ventana..."><button onclick="addTable()" class="primary">Agregar mesa</button></details>`}
function mesera(){let t=table(s.selected);return `<section class="section"><h2>Mesera · Mesas</h2>${tableButtons()}<div class="card"><div class="row"><h3>Mesa ${t.number} ${esc(t.name)}</h3><span class="tag ${t.open?'open':''}">${t.open?'Abierta':'Libre'}</span></div>${t.open?`<h3>Consumos registrados</h3>${t.items.map(x=>`<div class="row orderline"><span>${x.qty} × ${esc(x.name)}<br><small>${esc(x.origin)} ${esc(x.obs)}</small></span><b>${money(x.gift?0:x.price*x.qty)}</b></div>`).join('')||'<p class="muted">Sin consumos</p>'}<hr class="divider"><div class="row"><b>Total</b><b>${money(bill(t))}</b></div><h3>Agregar bebidas y platillos</h3>${s.orderReturnView?`<button class="order-back" type="button" onclick="backFromOrder()">← Volver a ${s.orderReturnView==='caja'?'Caja':'Administrador'}</button>`:''}<div id="draftPanel" class="card draft-panel" aria-live="polite">${draftPanelBody()}</div><div class="tabs">${[...new Set(data.products.map(x=>x.cat))].map(x=>`<button class="${s.category===x?'active':''}" onclick="category('${esc(x)}')">${esc(x)}</button>`).join('')}</div><div class="list">${dishRows('mesera')}</div>`:`<p class="muted">La cuenta se abrirá también si el cliente pide primero por QR.</p><button class="primary" onclick="openTable()">Abrir mesa</button>`}</div>${newTableForm()}<div id="draftSticky" class="draft-sticky">${draftStickyBody()}</div></section>`}
function cashNavigate(panel){panel=panel||'home';if(panel==='opening'&&s.cashSession)return note('Caja ya está abierta.');if(['cut','movement'].includes(panel)&&!s.cashSession)return note('Primero debes abrir Caja.');s.menuOpen=false;s.pay=null;s.cashPanel=panel;render();}
function cashServiceLabel(value){return ({mesa:'Mesa',mostrador:'Barra / mostrador',barra:'Barra / mostrador',recoger:'Para llevar',llevar:'Para llevar',domicilio:'Domicilio'})[value]||value||'Pedido';}
function cashAmount(items){return (items||[]).reduce((sum,x)=>sum+(x.gift?0:Number(x.price||0)*Number(x.qty||0)),0);}
function cashSearchText(account){return [account.folio,account.name,account.phone,account.address,account.service,account.tipo,account.number,account.location].join(' ').toLowerCase();}
function filterCashCards(){const term=(s.cashSearch||'').trim().toLowerCase();document.querySelectorAll('.cash-account-card').forEach(card=>{card.hidden=Boolean(term)&&!String(card.dataset.search||'').includes(term);});}
function cashAccountCard(account,type='account'){
  const totalAmount=Number(account.total||cashAmount(account.items));
  const title=type==='mesa'?'Mesa '+account.number:(account.folio||'Cuenta');
  const subtitle=type==='mesa'?`${account.items?.length||0} consumos · ${account.location||''}`:`${cashServiceLabel(account.service||account.tipo)} · ${account.name||'Cliente'}`;
  const search=cashSearchText(account);
  const id=type==='mesa'?account.number:account.id;
  const buttons=type==='mesa'
    ? `<button onclick="orderEntryFor(${Number(id)})">+ Consumo</button><button class="primary" onclick="s.pay={type:'mesa',id:${Number(id)}};s.cashPanel='home';render()">Ver cuenta</button><button onclick="printCashTable(${Number(id)})">Mini print</button>`
    : `<button class="primary" onclick="s.pay={type:'account',id:'${esc(id)}'};s.cashPanel='home';render()">Ver cuenta</button><button onclick="printCashAccount('${esc(id)}')">Mini print</button>`;
  return `<article class="cash-account-card" data-search="${esc(search)}"><div class="cash-account-main"><div><strong>${esc(title)}</strong><small>${esc(subtitle)}</small></div><strong class="cash-total">${money(totalAmount)}</strong></div><div class="cash-account-meta">${type==='mesa'?'Cuenta abierta':'Abierta '+(account.opened_at?new Date(account.opened_at).toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'}):'')}</div><div class="cash-account-actions">${buttons}</div></article>`;
}
function cashSummaryMarkup(){
  const x=s.cashSummary||{};
  return `<div class="cash-summary-grid"><div><small>Ventas</small><strong>${money(x.total_sales||0)}</strong></div><div><small>Efectivo</small><strong>${money(x.cash_sales||0)}</strong></div><div><small>Tarjeta</small><strong>${money(x.card_sales||0)}</strong></div><div><small>Transferencia</small><strong>${money(x.transfer_sales||0)}</strong></div></div>`;
}
function caja(){
  if(s.cashPanel==='opening')return cashOpeningView();
  if(s.cashPanel==='movement')return cashMovementView();
  if(s.cashPanel==='cut')return cashCutView();
  if(s.cashPanel==='cutDone')return cashCutDoneView();
  if(s.pay)return payPanel();
  const opened=Boolean(s.cashSession&&s.cashSession.status==='abierta');
  const tables=data.tables.filter(t=>t.open);
  const billRequests=tables.filter(t=>t.requestsBill);
  const accounts=s.cashOrders||[];
  const localOrders=(data.orders||[]).filter(o=>!o.paid&&!o.sentToCash);
  return `<section class="section cash-section"><h2>Caja principal</h2>
    <div class="cash-status ${opened?'is-open':'is-closed'}"><div><strong>${opened?'CAJA ABIERTA':'CAJA CERRADA'}</strong><small>${opened?'Desde '+new Date(s.cashSession.opened_at).toLocaleString('es-MX'):'Abre Caja para registrar cobros y pedidos'}</small></div><div class="cash-fund"><small>${opened?'Fondo inicial':'Estado'}</small><strong>${opened?money(s.cashSession.opening_cash||0):'—'}</strong></div><div class="cash-status-actions">${opened?`<button onclick="cashNavigate('movement')">Movimiento</button><button class="primary" onclick="cashNavigate('cut')">Corte de caja</button>`:`<button class="primary" onclick="cashNavigate('opening')">Abrir caja</button>`}</div></div>
    ${s.cashSyncStatus==='error'?`<div class="notice warn">No se pudo actualizar Caja: ${esc(s.cashSyncError)} <button onclick="loadCashData(true)">Reintentar</button></div>`:''}
    ${opened?cashSummaryMarkup():''}
    ${billRequests.length?`<section class="cash-bill-alert"><div><small>ATENCIÓN DE SERVICIO</small><strong>${billRequests.length} ${billRequests.length===1?'mesa solicita':'mesas solicitan'} cuenta</strong><p>La mesera pidió preparar el cobro. La cuenta permanece abierta hasta registrar el pago.</p></div>${billRequests.map(t=>`<button class="cash-bill-request" onclick="s.pay={type:'mesa',id:${t.number}};s.cashPanel='home';render()">Mesa ${t.number} · ${money(bill(t))} <span>Ver cuenta →</span></button>`).join('')}</section>`:''}
    <div class="cash-quick-actions"><button onclick="enterStaffTables('caja')">Registrar en mesa</button><button ${opened?'':'disabled'} onclick="newCashOrder('barra')">Barra / mostrador</button><button ${opened?'':'disabled'} onclick="newCashOrder('llevar')">Para llevar</button><button ${opened?'':'disabled'} onclick="newCashOrder('domicilio')">Domicilio</button></div>
    <label class="cash-search-label">Buscar cuenta</label><input class="cash-search" id="cashSearch" placeholder="Mesa, folio, cliente o teléfono…" value="${esc(s.cashSearch)}" oninput="s.cashSearch=this.value;filterCashCards()">
    <div class="cash-section-title"><h3>Mesas abiertas</h3><small>${tables.length} cuentas</small></div>
    <div class="cash-account-list">${tables.map(t=>cashAccountCard(t,'mesa')).join('')||'<p class="muted">No hay mesas abiertas.</p>'}</div>
    <div class="cash-section-title"><h3>Pedidos de Caja abiertos</h3><small>${accounts.length} cuentas</small></div>
    <div class="cash-account-list">${accounts.map(a=>cashAccountCard(a,'account')).join('')||'<p class="muted">No hay pedidos de mostrador, para llevar o domicilio abiertos.</p>'}</div>
    ${localOrders.length?`<div class="cash-section-title"><h3>Pedidos pendientes de centralizar</h3><small>${localOrders.length}</small></div><p class="notice warn">Estos pedidos aún no aparecen en las cuentas compartidas. Envíalos a Caja para registrarlos.</p><div class="cash-account-list">${localOrders.map(o=>`<article class="cash-account-card local-order" data-search="${esc([o.folio,o.name,o.phone,o.service].join(' ').toLowerCase())}"><div class="cash-account-main"><div><strong>${esc(o.folio)}</strong><small>${esc(cashServiceLabel(o.service))} · ${esc(o.name||'Cliente')}</small></div><strong class="cash-total">${money(cashAmount(o.items))}</strong></div><div class="cash-account-actions"><button class="primary" onclick="s.pay={type:'order',id:'${esc(o.folio)}'};render()">Revisar / enviar</button></div></article>`).join('')}</div>`:''}
    <details class="cash-secondary" ${s.cashSecondaryOpen?'open':''} ontoggle="s.cashSecondaryOpen=this.open"><summary>Funciones secundarias</summary>
      <p class="cash-secondary-description">Accesos complementarios de operación.</p>
      
      ${newTableForm()}
    </details>
  </section>`;
}
function cashOpeningView(){return `<section class="section cash-section"><h2>Abrir caja</h2><div class="card cash-form-card"><p>Cuenta el efectivo que queda como fondo inicial antes de comenzar.</p><label>Fondo inicial</label><input id="cashOpeningAmount" type="number" min="0" step="0.01" placeholder="0.00"><div class="cash-form-actions"><button onclick="cashNavigate('home')">Cancelar</button><button class="primary" onclick="openCashRegister()">Confirmar apertura</button></div></div></section>`;}
function cashMovementView(){return `<section class="section cash-section"><h2>Movimiento de caja</h2><div class="card cash-form-card"><label>Tipo de movimiento</label><select id="cashMovementType"><option value="gasto">Gasto</option><option value="retiro">Retiro de efectivo</option><option value="ingreso">Ingreso de efectivo</option></select><label>Importe</label><input id="cashMovementAmount" type="number" min="0.01" step="0.01" placeholder="0.00"><label>Concepto</label><input id="cashMovementConcept" maxlength="240" placeholder="Ej. compra de hielo, cambio para caja…"><div class="cash-form-actions"><button onclick="cashNavigate('home')">Cancelar</button><button class="primary" onclick="saveCashMovement()">Guardar movimiento</button></div></div></section>`;}
function cashCutView(){
  const x=s.cashSummary||{};
  const expected=Number(x.expected_cash||0);
  return `<section class="section cash-section"><h2>Corte de caja</h2><div class="card cash-cut-card"><h3>Resumen de ventas</h3><div class="cash-cut-lines"><div><span>Fondo inicial</span><b>${money(s.cashSession?.opening_cash||0)}</b></div><div><span>Ventas en efectivo</span><b>${money(x.cash_sales||0)}</b></div><div><span>Ventas con tarjeta</span><b>${money(x.card_sales||0)}</b></div><div><span>Transferencias</span><b>${money(x.transfer_sales||0)}</b></div><div><span>Otros pagos</span><b>${money(x.other_sales||0)}</b></div><div><span>Ingresos de caja</span><b>${money(x.movement_income||0)}</b></div><div><span>Gastos</span><b>− ${money(x.expenses||0)}</b></div><div><span>Retiros</span><b>− ${money(x.withdrawals||0)}</b></div><div class="cash-cut-expected"><span>Efectivo esperado</span><b>${money(expected)}</b></div></div><label>Efectivo contado</label><input id="cashCountedAmount" type="number" min="0" step="0.01" placeholder="Cuenta el efectivo" oninput="cashCutLive()"><div id="cashDifference" class="cash-difference">Diferencia: —</div><div class="cash-form-actions"><button onclick="cashNavigate('home')">Cancelar</button><button class="primary" onclick="finishCashCut()">Confirmar corte</button></div></div></section>`;
}
function cashCutLive(){const el=$('#cashDifference'),raw=$('#cashCountedAmount')?.value;if(!el)return;if(raw===''){el.textContent='Diferencia: —';return;}const expected=Number(s.cashSummary?.expected_cash||0),counted=Number(raw),diff=counted-expected;el.textContent='Diferencia: '+money(diff)+(diff>0?' · Sobrante':diff<0?' · Faltante':' · Cuadra');}
function cashCutDoneView(){const r=s.cashCutReport||{};return `<section class="section cash-section"><h2>Corte de caja confirmado</h2><div class="card cash-cut-done"><p>El corte quedó registrado.</p><div class="cash-cut-lines"><div><span>Efectivo esperado</span><b>${money(r.expected_cash||0)}</b></div><div><span>Efectivo contado</span><b>${money(r.counted_cash||0)}</b></div><div class="cash-cut-expected"><span>Diferencia</span><b>${money(r.difference||0)}</b></div></div><div class="cash-form-actions"><button onclick="printCashCut()">Mini print · Corte</button><button class="primary" onclick="cashNavigate('home')">Volver a Caja</button></div></div></section>`;}
async function loadCashData(forceRender=false){
  if(!window.BD||!s.authVerified||!(s.staffRole==='Cajera'||s.staffRole==='Administrador'))return;
  s.cashSyncStatus='pending';
  try{
    const [state,accounts]=await Promise.all([BD.getCashState(),BD.getCashAccounts()]);
    s.cashSession=state?.session||null;
    s.cashSummary=state?.summary||null;
    s.cashOrders=Array.isArray(accounts)?accounts:[];
    s.cashSyncStatus='ok';s.cashSyncError='';
    if(forceRender&&s.view==='caja'&&s.cashPanel==='home'&&!s.pay){const active=document.activeElement;if(!active||!['INPUT','TEXTAREA','SELECT'].includes(active.tagName))render();}
  }catch(e){s.cashSyncStatus='error';s.cashSyncError=String(e?.message||e);console.warn('Caja: no se pudo sincronizar',s.cashSyncError);if(forceRender&&s.view==='caja')render();}
}
async function openCashRegister(){
  const amount=Number($('#cashOpeningAmount')?.value||0);
  if(!Number.isFinite(amount)||amount<0)return note('Indica un fondo inicial válido.');
  if(!window.BD||!s.authVerified)return note('Inicia sesión para abrir Caja.');
  const op=s.pendingCashOpenOp||(s.pendingCashOpenOp=newOperationUUID());
  try{
    const opened=await BD.openCash(amount,op);
    s.pendingCashOpenOp=null;s.cashSession=opened;s.cashPanel='home';
    await loadCashData(false);note('Caja abierta correctamente.');
  }catch(e){note('No se abrió Caja: '+(e?.message||e));}
}
async function saveCashMovement(){
  if(!s.cashSession)return note('Primero debes abrir Caja.');
  const type=$('#cashMovementType')?.value,amount=Number($('#cashMovementAmount')?.value||0),concept=$('#cashMovementConcept')?.value.trim();
  if(!Number.isFinite(amount)||amount<=0)return note('Indica un importe válido.');
  if(!concept)return note('Escribe el concepto del movimiento.');
  const op=s.pendingCashMovementOp||(s.pendingCashMovementOp=newOperationUUID());
  try{await BD.registerCashMovement(s.cashSession.id,type,amount,concept,op);s.pendingCashMovementOp=null;s.cashPanel='home';await loadCashData(false);note('Movimiento registrado.');}
  catch(e){note('No se registró el movimiento: '+(e?.message||e));}
}
async function finishCashCut(){
  if(!s.cashSession)return note('No hay una Caja abierta.');
  const rawCounted=$('#cashCountedAmount')?.value;
  if(rawCounted==='')return note('Indica el efectivo contado.');
  const counted=Number(rawCounted);
  if(!Number.isFinite(counted)||counted<0)return note('Indica el efectivo contado.')
  const op=s.pendingCashCutOp||(s.pendingCashCutOp=newOperationUUID());
  try{
    const report=await BD.cutCash(s.cashSession.id,counted,op);
    s.pendingCashCutOp=null;s.cashCutReport=report||{};s.cashSession=null;s.cashSummary=null;s.cashPanel='cutDone';render();
  }catch(e){note('No se pudo confirmar el corte: '+(e?.message||e));}
}
function printCashCut(){const r=s.cashCutReport||{};printCashTicket({title:'CORTE DE CAJA',date:r.closed_at?new Date(r.closed_at).toLocaleString('es-MX'):new Date().toLocaleString('es-MX'),cashier:s.staffUser,cut:r});}
function newCashOrder(service){if(!s.cashSession)return note('Primero debes abrir Caja.');s.view='menu';s.cart=[];s.service=service||'barra';s.orderReturnView='caja';s.cashOrderMode=service||'barra';s.category='Todas';s.expanded=null;note('Selecciona los productos y completa los datos del pedido.');}
function newCounter(){newCashOrder('barra');}
function importLocalOrder(folio){
  const order=data.orders.find(o=>o.folio===folio&&!o.paid&&!o.sentToCash);
  if(!order)return note('No se encontró el pedido pendiente.');
  if(!s.cashSession)return note('Primero debes abrir Caja.');
  const op=order.cashImportOperationId||(s.localImportOps[folio]||(s.localImportOps[folio]=newOperationUUID()));order.cashImportOperationId=op;save();
  const remoteType={barra:'mostrador',llevar:'recoger',domicilio:'domicilio',mesa:'mesa'}[order.service];
  if(remoteType==='mesa')return note('Los pedidos de mesa se registran desde Mesera.');
  if(order.service==='domicilio'&&(!order.name||!order.phone||!order.address))return note('El pedido de domicilio requiere nombre, teléfono y dirección.');
  BD.createCashOrder(remoteType,order.name||'Cliente',order.phone||'',order.address||'',order.notes||'',order.items,op)
    .then(async result=>{order.sentToCash=true;order.remoteCuentaId=result?.cuenta_id;save();s.pay={type:'account',id:result?.cuenta_id};await loadCashData(false);render();note('Pedido enviado a Caja y centralizado.');})
    .catch(e=>note('No se pudo centralizar el pedido: '+(e?.message||e)));
}
function payPanel(){
  const isTable=s.pay.type==='mesa';
  const isAccount=s.pay.type==='account';
  const t=isTable?table(s.pay.id):null;
  const account=isAccount?(s.cashOrders||[]).find(x=>String(x.id)===String(s.pay.id)):null;
  const o=s.pay.type==='order'?data.orders.find(x=>x.folio===s.pay.id):null;
  if(isTable&&!t)return '<div class="card">No se encontró la mesa. <button onclick="cashNavigate(\'home\')">Volver</button></div>';
  if(isAccount&&!account)return `<div class="card">La cuenta ya no aparece abierta. <button onclick="loadCashData(true)">Actualizar</button></div>`;
  if(o){return `<div class="card cash-detail"><div class="cash-detail-head"><div><h3>${esc(o.folio)}</h3><small>${esc(cashServiceLabel(o.service))} · ${esc(o.name||'Cliente')}</small></div><button onclick="cashNavigate('home')">Cerrar ×</button></div>${(o.items||[]).map(x=>`<div class="cash-detail-line"><span>${x.qty} × ${esc(x.name)}<small>${esc(x.obs||'')}</small></span><b>${money(x.price*x.qty)}</b></div>`).join('')}<div class="cash-detail-total"><span>Total</span><b>${money(cashAmount(o.items))}</b></div><div class="cash-form-actions"><button onclick="importLocalOrder('${esc(o.folio)}')">Enviar a Caja</button><button onclick="cashNavigate('home')">Volver</button></div></div>`;}
  const items=isTable?t.items:(account?.items||[]);
  const amount=isTable?bill(t):Number(account?.total||cashAmount(items));
  const title=isTable?'Mesa '+t.number:(account?.folio||'Cuenta');
  const service=isTable?'Mesa':cashServiceLabel(account?.service||account?.tipo);
  const ticket={title,service,customer:account?.name||'',phone:account?.phone||'',address:account?.address||'',notes:account?.notes||'',items,amount,date:account?.opened_at?new Date(account.opened_at).toLocaleString('es-MX'):new Date().toLocaleString('es-MX'),cashier:s.staffUser};
  return `<div class="card cash-detail" id="payment"><div class="cash-detail-head"><div><h3>${esc(title)}</h3><small>${esc(service)}${account?.name?' · '+esc(account.name):''}</small></div><button onclick="cashNavigate('home')">Cerrar ×</button></div>${items.map(x=>`<div class="cash-detail-line"><span>${x.qty} × ${esc(x.name)} ${x.gift?'(cortesía)':''}<small>${esc(x.obs||'')}</small></span><b>${money(x.gift?0:x.price*x.qty)}</b></div>`).join('')}<div class="cash-detail-total"><span>Total a cobrar</span><b>${money(amount)}</b></div>${account?.phone||account?.address?`<div class="cash-customer-data"><p>${esc(account.name||'')} · ${esc(account.phone||'')}</p><p>${esc(account.address||'')}</p></div>`:''}<div class="cash-form-actions"><button onclick="printCurrentCashAccount()">Mini print · Cuenta</button><button onclick="cashNavigate('home')">Volver</button></div>${s.cashSession?`<label>Forma de pago</label><select id="payMethod" onchange="renderPayFields()"><option value="efectivo">Efectivo</option><option value="transferencia">Transferencia</option><option value="tarjeta">Tarjeta</option><option value="otro">Otro</option></select><div id="payFields"><label>Efectivo recibido</label><input id="received" type="number" min="0" step=".01" oninput="changeCalc(${amount})"><div id="change"></div></div><button class="primary cash-charge" onclick="closeBill()">Cobrar y cerrar cuenta</button>`:`<p class="notice warn">Para cobrar necesitas abrir Caja.</p><button class="primary" onclick="cashNavigate('opening')">Abrir caja</button>`}</div>`;
}
function renderPayFields(){const m=$('#payMethod').value;$('#payFields').innerHTML=m==='efectivo'?'<label>Efectivo recibido</label><input id="received" type="number" min="0" step=".01" oninput="changeCalc()"><div id="change"></div>':'<label>Referencia (opcional)</label><input id="reference" placeholder="Folio de operación">';}
function changeCalc(){const isTable=s.pay?.type==='mesa',t=isTable?table(s.pay.id):null,a=t?bill(t):Number((s.cashOrders||[]).find(x=>String(x.id)===String(s.pay?.id))?.total||0),n=Number($('#received')?.value||0);$('#change').textContent='Cambio: '+money(Math.max(0,n-a));}
async function closeBill(){
  if(!s.pay)return;
  if(s.pay.type==='order')return note('Primero envía este pedido a Caja para centralizarlo.');
  if(!s.authVerified||!window.BD)return note('Inicia sesión para cobrar.');
  if(!s.cashSession)return note('Primero debes abrir Caja.');
  const t=s.pay.type==='mesa'?table(s.pay.id):null;
  const account=(s.cashOrders||[]).find(x=>String(x.id)===String(s.pay.id));
  const accountId=t?.remoteCuentaId||account?.id;
  const amount=t?bill(t):Number(account?.total||cashAmount(account?.items));
  if(!accountId)return note('Esta cuenta no tiene identificador compartido en Supabase.');
  const method=$('#payMethod')?.value||'efectivo';
  if(method==='efectivo'&&Number($('#received')?.value||0)<amount)return note('El efectivo recibido es menor al total.');
  const operation=s.pendingPayOp?.account===accountId?s.pendingPayOp.id:newOperationUUID();
  s.pendingPayOp={account:accountId,id:operation};
  try{
    const result=await BD.chargeAccount(accountId,method,operation,$('#reference')?.value||'');
    s.pendingPayOp=null;s.pay=null;s.cashPanel='home';
    try{await refreshSharedTables(true,true);await loadCashData(false);note('Pago registrado. Cuenta cerrada para todo el personal.');}
    catch(e){handleSyncError(e);note('Pago registrado. Actualiza Caja para confirmar el cierre.');}
  }catch(e){note('No se cobró la cuenta: '+(e?.message||e));}
}
function printCashTable(number){const t=table(number);if(!t)return note('No se encontró la mesa.');printCashTicket({title:'Mesa '+number,service:'Mesa',items:t.items,amount:bill(t),date:new Date().toLocaleString('es-MX'),cashier:s.staffUser,notes:''});}
function printCashAccount(id){const a=(s.cashOrders||[]).find(x=>String(x.id)===String(id));if(!a)return note('No se encontró la cuenta.');printCashTicket({title:a.folio||'Cuenta',service:cashServiceLabel(a.service||a.tipo),customer:a.name||'',phone:a.phone||'',address:a.address||'',notes:a.notes||'',items:a.items||[],amount:Number(a.total||cashAmount(a.items)),date:a.opened_at?new Date(a.opened_at).toLocaleString('es-MX'):new Date().toLocaleString('es-MX'),cashier:s.staffUser});}
function printCurrentCashAccount(){if(s.pay?.type==='mesa')return printCashTable(s.pay.id);if(s.pay?.type==='account')return printCashAccount(s.pay.id);}
function printCashTicket(ticket){s.cashPrintData=ticket;render();setTimeout(()=>window.print(),120);}
function cashPrintArea(){
  const t=s.cashPrintData;if(!t)return '';
  const items=t.items||[];
  const cut=t.cut||null;
  return `<div class="print-area"><div class="thermal-ticket"><center><strong>DOÑA ESTELA</strong><small>COCINA ECONÓMICA</small><small>SABOR CASERO, COMO EN CASA</small></center><hr><strong>${esc(t.title||'NOTA DE CONSUMO')}</strong>${t.service?`<div>${esc(t.service)}</div>`:''}${t.customer?`<div>Cliente: ${esc(t.customer)}</div>`:''}${t.phone?`<div>Tel: ${esc(t.phone)}</div>`:''}${t.address?`<div>Entrega: ${esc(t.address)}</div>`:''}${t.date?`<div>Fecha: ${esc(t.date)}</div>`:''}${t.cashier?`<div>Cajera: ${esc(t.cashier)}</div>`:''}<hr>${items.map(x=>`<div class="print-item"><span>${x.qty} × ${esc(x.name)}</span><b>${money((x.gift?0:x.price*x.qty))}</b></div>${x.obs?`<small>${esc(x.obs)}</small>`:''}`).join('')}<hr><div class="print-total"><span>TOTAL</span><b>${money(t.amount||0)}</b></div>${t.payment?`<div>Pago: ${esc(t.payment)}</div>`:''}${t.received!=null?`<div>Recibido: ${money(t.received)}</div><div>Cambio: ${money(t.change||0)}</div>`:''}${t.notes?`<p>Notas: ${esc(t.notes)}</p>`:''}${cut?`<hr><strong>RESUMEN DEL CORTE</strong><div>Fondo inicial: ${money(cut.opening_cash||0)}</div><div>Ventas efectivo: ${money(cut.cash_sales||0)}</div><div>Ventas tarjeta: ${money(cut.card_sales||0)}</div><div>Transferencias: ${money(cut.transfer_sales||0)}</div><div>Otros: ${money(cut.other_sales||0)}</div><div>Ingresos: ${money(cut.movement_income||0)}</div><div>Gastos: −${money(cut.expenses||0)}</div><div>Retiros: −${money(cut.withdrawals||0)}</div><div>Esperado: ${money(cut.expected_cash||0)}</div><div>Contado: ${money(cut.counted_cash||0)}</div><div class="print-total">Diferencia: ${money(cut.difference||0)}</div>`:''}<hr><center><small>Gracias por su preferencia</small></center></div></div>`;
}

function invitePasswordView(){return `<section class="section invite-accept"><div class="invite-accept-card"><span class="admin-kicker">BIENVENIDA AL EQUIPO</span><h2>Activa tu acceso</h2><p>Establece una contraseña personal para entrar al sistema de Doña Estela.</p><label for="invitePassword">Nueva contraseña</label><input id="invitePassword" type="password" autocomplete="new-password" minlength="8" placeholder="Mínimo 8 caracteres"><label for="invitePasswordConfirm">Confirmar contraseña</label><input id="invitePasswordConfirm" type="password" autocomplete="new-password" minlength="8" placeholder="Repite tu contraseña"><button class="admin-primary" id="inviteFinish" onclick="finishEmployeeInvite()">Activar mi acceso</button><small>Tu cuenta será personal. No compartas tu contraseña.</small></div></section>`;}
async function finishEmployeeInvite(){const password=$('#invitePassword')?.value||'',confirmPassword=$('#invitePasswordConfirm')?.value||'';if(password.length<8)return note('La contraseña debe tener al menos 8 caracteres.');if(password!==confirmPassword)return note('Las contraseñas no coinciden.');const button=$('#inviteFinish');if(button){button.disabled=true;button.textContent='Activando acceso…';}try{const role=await BD.completeInvitePassword(password);s.staffRole=role.role;s.staffUser=role.user;s.authVerified=true;s.authPerms=role.permissions||[];s.view=role.role==='Administrador'?'admin':role.role==='Cajera'?'caja':'mesera';s.notice='Acceso activado correctamente. Ya puedes ingresar.';resetSharedTablesView();render();void syncNow();if(s.view==='admin')void loadAdminData();}catch(e){note('No se pudo activar el acceso: '+(e?.message||'El enlace puede haber vencido. Solicita una nueva invitación.'));}finally{if(button?.isConnected){button.disabled=false;button.textContent='Activar mi acceso';}}}
const ADMIN_MODULE_LABELS={caja:'Caja',catalogos:'Catálogos',compras:'Compras',configuracion:'Configuración',empleados:'Personal',entregas:'Entregas',finanzas:'Finanzas',inventario:'Inventario',mesas:'Mesas',pedidos:'Pedidos',promociones:'Promociones',reportes:'Reportes',ventas:'Ventas'};
function openAdminTab(tab){s.adminTab=['inicio','equipo','permisos'].includes(tab)?tab:'inicio';render();if(!s.employeeLoaded&&!s.employeeLoading)void loadAdminData();if(s.adminTab==='permisos'&&s.employeeSelected&&s.employeePermissionsLoadedFor!==s.employeeSelected)void loadEmployeePermissions(s.employeeSelected);}
async function loadAdminData(){if(!s.authVerified||s.staffRole!=='Administrador')return;s.employeeLoading=true;s.employeeError='';render();try{const [employees,catalogs,roles]=await Promise.all([BD.getEmployees(true),BD.getEmployeeCatalogs(),BD.getAvailableRoles()]);s.employees=Array.isArray(employees)?employees:[];s.employeeRoles=Array.isArray(roles)?roles:(Array.isArray(catalogs?.roles)?catalogs.roles:[]);s.employeeCatalogs=catalogs||{permissions:[],roles:[]};s.employeeLoaded=true;if(s.employeeSelected&&!s.employees.some(x=>x.usuario_id===s.employeeSelected))s.employeeSelected=null;}catch(e){s.employeeError=e?.message||'No se pudo consultar el equipo.';s.employeeLoaded=true;}finally{s.employeeLoading=false;if(s.view==='admin')render();}}
function reloadAdminData(){s.employeeLoaded=false;void loadAdminData();}
function employeeById(id){return (s.employees||[]).find(x=>String(x.usuario_id)===String(id));}
function selectEmployee(id,tab='permisos'){s.employeeSelected=String(id);s.employeePermissionsLoadedFor=null;s.employeePermissionError='';s.employeeEditOpen=false;s.adminTab=tab;render();void loadEmployeePermissions(String(id));}
async function loadEmployeePermissions(id){if(!id||!s.authVerified)return;s.employeePermissionLoading=true;s.employeePermissionError='';render();try{const rows=await BD.getEmployeePermissions(id);s.employeePermissions=Array.isArray(rows)?rows:[];s.employeePermissionsLoadedFor=String(id);}catch(e){s.employeePermissionError=e?.message||'No se pudieron consultar los permisos.';}finally{s.employeePermissionLoading=false;if(s.view==='admin'&&s.adminTab==='permisos')render();}}
function employeePermissionOrigin(origin){return ({heredado_por_rol:'Incluido por perfil',individual_concedido:'Asignado individualmente',individual_denegado:'Denegado individualmente',sin_asignacion:'Sin asignación',usuario_inactivo:'Cuenta inactiva',membresia_inactiva:'Acceso suspendido'})[origin]||'Personalizado';}
async function changeEmployeePermission(userId,permissionId,granted){if(s.employeeSaving)return;s.employeeSaving=true;try{await BD.setEmployeePermission(userId,permissionId,granted);await loadEmployeePermissions(userId);s.notice='Permiso actualizado y validado por Supabase.';}catch(e){s.employeePermissionError=e?.message||'No se pudo actualizar el permiso.';s.notice='No se guardó el permiso: '+s.employeePermissionError;}finally{s.employeeSaving=false;if(s.view==='admin')render();}}
function openEmployeeInvite(){s.employeeFormOpen=!s.employeeFormOpen;render();}
async function inviteEmployee(){const name=$('#newEmployeeName')?.value.trim()||'',email=$('#newEmployeeEmail')?.value.trim().toLowerCase()||'',phone=$('#newEmployeePhone')?.value.trim()||'',position=$('#newEmployeePosition')?.value.trim()||'',code=$('#newEmployeeCode')?.value.trim()||'',roleId=$('#newEmployeeRole')?.value||'';if(!name||!email||!code||!roleId)return note('Completa nombre, correo, código y perfil de acceso.');const button=$('#inviteEmployeeButton');if(button){button.disabled=true;button.textContent='Enviando invitación…';}try{const result=await BD.inviteEmployee({negocio_id:BD.cfg.negocioId,nombre:name,correo:email,telefono:phone,puesto:position,codigo_personal:code,rol_id:roleId});if(!result?.ok)throw Error(result?.error||'No se pudo completar el alta.');s.employeeFormOpen=false;s.notice='Invitación enviada a '+email+'. La persona deberá crear su contraseña desde el correo.';s.employeeLoaded=false;await loadAdminData();}catch(e){note('No se pudo invitar al empleado: '+(e?.message||'Error del servidor.'));}finally{if(button?.isConnected){button.disabled=false;button.textContent='Enviar invitación segura';}}}
function openEmployeeEditor(id){s.employeeSelected=String(id);s.employeeEditOpen=true;render();}
async function saveEmployeeDetails(id){const position=$('#employeePosition')?.value.trim()||'',notes=$('#employeeNotes')?.value.trim()||'';const button=$('#employeeProfileSave');if(button){button.disabled=true;button.textContent='Guardando…';}try{await BD.updateEmployeeProfile(id,position,notes);s.employeeEditOpen=false;s.notice='Ficha laboral actualizada.';s.employeeLoaded=false;await loadAdminData();}catch(e){note('No se pudo actualizar la ficha: '+(e?.message||'Error del servidor.'));}finally{if(button?.isConnected){button.disabled=false;button.textContent='Guardar ficha';}}}
async function changeEmployeeStatus(id,next){const person=employeeById(id);if(!person)return;const action=next==='activo'?'reactivar':'suspender';if(!confirm('¿Deseas '+action+' el acceso de '+(person.nombre||'este empleado')+'?'))return;try{await BD.setEmployeeStatus(id,next);s.notice=next==='activo'?'Empleado reactivado.':'Acceso del empleado suspendido.';s.employeeLoaded=false;if(s.adminTab==='permisos')s.adminTab='equipo';await loadAdminData();}catch(e){note('No se pudo cambiar el estado: '+(e?.message||'Error del servidor.'));}}
function employeeInviteForm(){const roles=s.employeeRoles||[];return `<div class="admin-invite-panel"><div class="admin-panel-heading"><div><span class="admin-kicker">NUEVO ACCESO</span><h3>Invitar colaborador</h3><p>Se enviará un correo para que cree su contraseña personal.</p></div><button class="admin-quiet" onclick="openEmployeeInvite()" aria-label="Cerrar">×</button></div><div class="admin-form-grid"><div><label for="newEmployeeName">Nombre completo</label><input id="newEmployeeName" autocomplete="name" placeholder="Nombre del colaborador"></div><div><label for="newEmployeeEmail">Correo electrónico</label><input id="newEmployeeEmail" type="email" autocomplete="email" placeholder="persona@correo.com"></div><div><label for="newEmployeeCode">Código de empleado</label><input id="newEmployeeCode" placeholder="DE-001"></div><div><label for="newEmployeePosition">Puesto</label><input id="newEmployeePosition" placeholder="Cocina, caja, servicio…"></div><div><label for="newEmployeePhone">Teléfono (opcional)</label><input id="newEmployeePhone" type="tel" autocomplete="tel" placeholder="Número de contacto"></div><div><label for="newEmployeeRole">Perfil inicial</label><select id="newEmployeeRole">${roles.map(r=>`<option value="${r.id}">${esc(r.nombre)}</option>`).join('')}</select></div></div><div class="admin-form-actions"><button class="admin-primary" id="inviteEmployeeButton" onclick="inviteEmployee()" ${roles.length?'':'disabled'}>Enviar invitación segura</button><small>El propietario conserva siempre el control total del negocio.</small></div></div>`;}
function employeeCard(person){const active=person.estado_personal==='activo'&&person.estado_membresia==='activa',selected=String(s.employeeSelected)===String(person.usuario_id);return `<article class="admin-employee-card ${selected?'is-selected':''}"><div class="admin-avatar">${esc((person.nombre||'P').trim().slice(0,1).toUpperCase())}</div><div class="admin-employee-info"><strong>${esc(person.nombre||'Colaborador')}</strong><span>${esc(person.puesto||'Puesto sin definir')} · ${esc(person.codigo_personal||'Sin código')}</span><small>Alta: ${person.fecha_alta?new Date(person.fecha_alta+'T12:00:00').toLocaleDateString('es-MX'):'—'}</small></div><span class="admin-status ${active?'is-active':'is-inactive'}">${active?'Activo':'Inactivo'}</span><div class="admin-employee-actions"><button onclick="selectEmployee('${person.usuario_id}','permisos')">Permisos</button><button onclick="openEmployeeEditor('${person.usuario_id}')">Ficha</button>${active?`<button class="admin-danger-quiet" onclick="changeEmployeeStatus('${person.usuario_id}','suspendido')">Suspender</button>`:`<button onclick="changeEmployeeStatus('${person.usuario_id}','activo')">Reactivar</button>`}</div></article>`;}
function employeeProfileEditor(person){if(!s.employeeEditOpen||!person)return '';return `<div class="admin-invite-panel"><div class="admin-panel-heading"><div><span class="admin-kicker">FICHA LABORAL</span><h3>${esc(person.nombre||'Colaborador')}</h3><p>Los datos de acceso y la identidad se mantienen protegidos.</p></div><button class="admin-quiet" onclick="s.employeeEditOpen=false;render()">×</button></div><div class="admin-form-grid"><div><label for="employeePosition">Puesto</label><input id="employeePosition" value="${esc(person.puesto||'')}"></div><div><label>Teléfono registrado</label><input value="${esc(person.telefono||'—')}" disabled></div><div class="admin-form-full"><label for="employeeNotes">Notas internas</label><textarea id="employeeNotes" rows="3">${esc(person.notas||'')}</textarea></div></div><div class="admin-form-actions"><button class="admin-primary" id="employeeProfileSave" onclick="saveEmployeeDetails('${person.usuario_id}')">Guardar ficha</button></div></div>`;}
function adminTeamView(){const people=s.employees||[],active=people.filter(p=>p.estado_personal==='activo'&&p.estado_membresia==='activa'),inactive=people.length-active.length,search=s.employeeSearch.trim().toLowerCase(),filtered=people.filter(p=>[p.nombre,p.puesto,p.codigo_personal].some(v=>String(v||'').toLowerCase().includes(search)));const selected=employeeById(s.employeeSelected);return `<div class="admin-workspace"><div class="admin-section-intro"><div><span class="admin-kicker">GESTIÓN DEL EQUIPO</span><h3>Personas y accesos</h3><p>Invita al personal, organiza sus puestos y administra el acceso individual de cada colaborador.</p></div><button class="admin-primary" onclick="openEmployeeInvite()">＋ Invitar colaborador</button></div><div class="admin-metrics"><div><small>Colaboradores activos</small><strong>${active.length}</strong></div><div><small>Inactivos o suspendidos</small><strong>${inactive}</strong></div><div><small>Perfiles disponibles</small><strong>${(s.employeeRoles||[]).length}</strong></div></div>${s.employeeError?`<div class="admin-error">${esc(s.employeeError)} <button onclick="reloadAdminData()">Reintentar</button></div>`:''}${s.employeeLoading?'<div class="admin-empty">Consultando personal y permisos…</div>':''}${s.employeeFormOpen?employeeInviteForm():''}${employeeProfileEditor(selected)}<div class="admin-list-heading"><div><h3>Directorio de personal</h3><small>${people.length} registros · datos del negocio</small></div><div class="admin-search"><input aria-label="Buscar empleado" placeholder="Buscar por nombre, puesto o código" value="${esc(s.employeeSearch)}" oninput="s.employeeSearch=this.value.toLowerCase();document.querySelectorAll('.admin-employee-card').forEach(card=>card.hidden=!card.textContent.toLowerCase().includes(s.employeeSearch))"></div></div><div class="admin-employee-list">${filtered.map(employeeCard).join('')||(!s.employeeLoading?'<div class="admin-empty"><strong>Aún no hay colaboradores registrados</strong><span>Invita al primer integrante del equipo para asignarle un perfil y permisos.</span></div>':'')}</div></div>`;}
function adminPermissionsView(){const people=s.employees||[],selected=employeeById(s.employeeSelected),rows=s.employeePermissions||[],modules=[...new Set(rows.map(p=>p.modulo))];return `<div class="admin-workspace"><div class="admin-section-intro"><div><span class="admin-kicker">CONTROL DE ACCESO</span><h3>Roles y permisos</h3><p>Define exactamente qué puede consultar o modificar cada colaborador. El servidor valida cada cambio.</p></div><button class="admin-quiet" onclick="reloadAdminData()">↻ Actualizar</button></div><div class="admin-permission-select"><label for="permissionEmployee">Colaborador</label><select id="permissionEmployee" onchange="selectEmployee(this.value,'permisos')"><option value="">Selecciona una persona</option>${people.map(p=>`<option value="${p.usuario_id}" ${String(s.employeeSelected)===String(p.usuario_id)?'selected':''}>${esc(p.nombre||p.codigo_personal)} · ${esc(p.puesto||'Sin puesto')}</option>`).join('')}</select></div>${!selected?'<div class="admin-empty"><strong>Selecciona un colaborador</strong><span>Los permisos se muestran de forma individual y no afectan a otros negocios.</span></div>':`<div class="admin-selected-person"><div class="admin-avatar">${esc((selected.nombre||'P').trim().slice(0,1).toUpperCase())}</div><div><strong>${esc(selected.nombre||'Colaborador')}</strong><small>${esc(selected.puesto||'Puesto sin definir')} · ${esc(selected.codigo_personal||'')}</small></div><span class="admin-status ${selected.estado_personal==='activo'&&selected.estado_membresia==='activa'?'is-active':'is-inactive'}">${selected.estado_personal==='activo'&&selected.estado_membresia==='activa'?'Activo':'Inactivo'}</span></div>${s.employeePermissionError?`<div class="admin-error">${esc(s.employeePermissionError)}</div>`:''}${s.employeePermissionLoading?'<div class="admin-empty">Cargando permisos efectivos…</div>':modules.map(module=>`<section class="admin-permission-group"><div class="admin-permission-group-title"><h4>${esc(ADMIN_MODULE_LABELS[module]||module)}</h4><small>${rows.filter(p=>p.modulo===module&&p.permitido).length} autorizados</small></div>${rows.filter(p=>p.modulo===module).map(p=>`<label class="admin-permission-row"><span><strong>${esc(p.descripcion||p.accion||p.clave)}</strong><small>${esc(employeePermissionOrigin(p.origen))}</small></span><input type="checkbox" ${p.permitido?'checked':''} ${s.employeeSaving||selected.estado_personal!=='activo'||selected.estado_membresia!=='activa'?'disabled':''} onchange="changeEmployeePermission('${selected.usuario_id}','${p.permiso_id}',this.checked)"></label>`).join('')}</section>`).join('')||'<div class="admin-empty">No hay permisos disponibles para esta cuenta.</div>'}`}`;}
async function requestTableBill(number){if(!s.authVerified||!window.BD)return note('Inicia sesión para solicitar la cuenta.');const t=table(number);if(!t||!t.open)return note('La mesa no tiene una cuenta abierta.');try{await BD.requestTableBill(number);await refreshSharedTables(true,true);note('Solicitud enviada a Caja. La cuenta permanece abierta hasta el cobro.');}catch(e){note('No se pudo enviar la solicitud: '+(e?.message||e));}}
function mesas(){const t=table(s.selected)||data.tables[0];if(!t)return '<section class="section">No hay mesas configuradas.</section>';const canOpen=s.staffRole==='Administrador'||s.authPerms.includes('mesas.gestionar')||s.authPerms.includes('pedidos.gestionar');const sum=t.items.reduce((n,x)=>n+Number(x.price||0)*Number(x.qty||0),0);return `<section class="premium-module"><header class="premium-module-hero"><span class="premium-kicker">DOÑA ESTELA · SERVICIO</span><h2>Mesas & cuentas abiertas</h2><p>Selecciona una mesa para consultar su consumo y atender el servicio.</p></header><div class="premium-table-layout"><aside class="premium-table-picker"><div class="premium-section-label">SALÓN · 9 MESAS</div>${data.tables.map(x=>`<button class="premium-table-tile ${x.number===t.number?'selected':''} ${x.requestsBill?'bill-request':''}" onclick="selectTable(${x.number})"><span>Mesa ${x.number}</span><small>${x.requestsBill?'Solicita cuenta':x.open?'Ocupada':'Disponible'}</small><b>${x.open?money(x.items.reduce((v,i)=>v+Number(i.price||0)*Number(i.qty||0),0)):'—'}</b></button>`).join('')}</aside><article class="premium-account-panel"><div class="premium-account-heading"><div><span class="premium-kicker">DETALLE DE CONSUMO</span><h3>Mesa ${t.number}</h3><small>${t.open?'Cuenta abierta':'Mesa disponible'}</small></div><span class="premium-status ${t.requestsBill?'pending':t.open?'occupied':'free'}">${t.requestsBill?'Cuenta solicitada':t.open?'En servicio':'Disponible'}</span></div>${t.open?`<div class="premium-consumption-list"><div class="premium-consumption-head"><span>Producto</span><span>Cant.</span><span>Importe</span></div>${t.items.map(x=>`<div class="premium-consumption-row"><span>${esc(x.name)}${x.obs?`<small>${esc(x.obs)}</small>`:''}</span><span>${Number(x.qty||0)}</span><b>${money(Number(x.price||0)*Number(x.qty||0))}</b></div>`).join('')||'<p class="muted">Aún no hay consumos.</p>'}</div><div class="premium-account-total"><span>Total acumulado</span><strong>${money(sum)}</strong></div><div class="premium-account-actions"><button class="premium-primary" onclick="orderEntryFor(${t.number})">Agregar consumo</button><button class="premium-secondary" onclick="requestTableBill(${t.number})" ${t.requestsBill?'disabled':''}>${t.requestsBill?'Solicitud enviada':'Solicitar cuenta'}</button></div><p class="premium-account-note">${t.requestsBill?'Caja ya recibió el aviso. La mesa continúa abierta hasta que se registre el pago.':'Al solicitar la cuenta, Caja recibirá un aviso para cobrar. No se cierra la mesa automáticamente.'}</p>`:`<div class="premium-empty-state"><strong>Mesa lista para recibir clientes</strong><p>La cuenta se abrirá al iniciar el servicio.</p>${canOpen?'<button class="premium-primary" onclick="s.view=\'mesera\';openTable()">Abrir mesa</button>':'<p class="premium-account-note">La mesa está disponible. Solicita al personal autorizado que la abra.</p>'}</div>`}</article></div></section>`;}
function adminHomeView(){
 const opened=data.tables.filter(t=>t.open);
 const requests=opened.filter(t=>t.requestsBill);
 const modules=[
  ['Catálogos','Productos, precios, fotografías y promociones.','catalogos'],
  ['Mesas y cuentas','Consumos y atención de mesas.','mesas'],
  ['Caja','Cobros, pedidos y corte.','caja'],
  ['Inventario','Insumos, recetas y existencias.','inventario'],
  ['Reportes','Ventas y resultados del negocio.','reportes'],
  ['Códigos QR','Accesos directos para las mesas.','qr']
 ];
 return `<div class="admin-home">
  <div class="admin-home-heading">
   <div><span class="admin-kicker">RESUMEN DEL NEGOCIO</span><h3>Operación de hoy</h3><p>Accede directamente a las herramientas de Doña Estela.</p></div>
   <span class="admin-home-sync ${s.syncStatus==='error'?'is-error':''}">${s.syncStatus==='error'?'Revisar conexión':'Datos sincronizados'}</span>
  </div>
  <div class="admin-home-stats">
   <article><small>Mesas abiertas</small><strong>${opened.length} <span>/ ${data.tables.length}</span></strong></article>
   <article><small>Solicitudes de cuenta</small><strong>${requests.length}</strong></article>
   <article><small>Personal registrado</small><strong>${(s.employees||[]).filter(x=>x.estado_personal==='activo'&&x.estado_membresia==='activa').length}</strong></article>
  </div>
  ${s.syncStatus==='error'?'<p class="admin-home-warning">No se pudo confirmar la información compartida. Revisa la conexión antes de operar.</p>':''}
  <div class="admin-home-section-title"><div><h4>Herramientas del negocio</h4><p>Todo lo que necesitas para administrar y operar.</p></div></div>
  <div class="admin-home-modules">${modules.map(([name,description,view])=>`<button type="button" class="admin-home-module" onclick="go('${view}')"><strong>${name}</strong><span>${description}</span><b>Abrir sección <i>→</i></b></button>`).join('')}</div>
  <div class="admin-home-section-title admin-home-tables-title"><div><h4>Mesas en servicio</h4><p>Consulta rápidamente las cuentas abiertas.</p></div><button type="button" onclick="go('mesas')">Ver todas las mesas</button></div>
  <div class="admin-home-open-tables">${opened.map(t=>`<button type="button" onclick="s.selected=${t.number};go('mesas')"><span>Mesa ${t.number}</span><strong>${money(bill(t))}</strong><small>${t.requestsBill?'Solicita cuenta':'En servicio'}</small></button>`).join('')||'<p class="admin-home-empty">No hay mesas abiertas en este momento.</p>'}</div>
 </div>`;
}
function admin(){if(!s.authVerified||s.staffRole!=='Administrador')return '<section class="section"><div class="admin-empty"><strong>Acceso no disponible</strong><span>Inicia sesión con una cuenta administradora de este negocio.</span></div></section>';if(!s.employeeLoaded&&!s.employeeLoading)setTimeout(()=>loadAdminData(),0);if(!['inicio','equipo','permisos'].includes(s.adminTab))s.adminTab='inicio';return `<section class="admin-shell"><div class="admin-hero"><div><span class="admin-kicker">DOÑA ESTELA · GESTIÓN DEL NEGOCIO</span><h2>Administración</h2><p>Control claro de tu negocio, desde cualquier dispositivo.</p></div><div class="admin-secure-mark"><span>●</span> ACCESO VERIFICADO</div></div><nav class="admin-nav"><button class="${s.adminTab==='inicio'?'active':''}" onclick="openAdminTab('inicio')">Inicio</button><button class="${s.adminTab==='equipo'?'active':''}" onclick="openAdminTab('equipo')">Equipo</button><button class="${s.adminTab==='permisos'?'active':''}" onclick="openAdminTab('permisos')">Roles y permisos</button></nav>${s.adminTab==='permisos'?adminPermissionsView():s.adminTab==='equipo'?adminTeamView():adminHomeView()}<footer class="admin-footer">La información y los permisos corresponden únicamente a Doña Estela Cocina Económica.</footer></section>`;}

// Promociones Flash: demostración local. No envía push ni altera precios del catálogo.
function flashValid(p){const now=Date.now(),start=new Date(p.start).getTime(),end=new Date(p.end).getTime();return p.enabled&&Number.isFinite(start)&&Number.isFinite(end)&&now>=start&&now<=end&&Number(p.price)>=0&&Number(p.limit)>Number(p.used||0)}
function flashCustomer(){
  const promos = data.flashPromos.filter(flashValid);
  if (!promos.length) return '';

  return `<section class="customer-offer">
    <div class="offer-banner">
      <strong>PROMOCIONES<br><em>FLASH</em></strong>
      <p>Precios especiales por tiempo y unidades limitadas. La vigencia se valida al enviar tu pedido.</p>
    </div>
    <div class="offer-list">${promos.map(f => {
      const p = product(f.productId);
      return p ? `<article class="offer-product">
        <img src="${f.imagen_url||photo(p)}" alt="${esc(f.name||p.name)}">
        <div>
          <b>${esc(p.name)}</b>
          <small>Precio habitual: <s>${money(p.price)}</s></small>
          <strong>${money(f.price)}</strong>
          <small>Hasta ${esc(new Date(f.end).toLocaleString('es-MX'))}</small>
        </div>
        <button class="primary" onclick="flashAdd('${f.id}')">Agregar oferta</button>
      </article>` : '';
    }).join('')}</div>
  </section>`;
}
function flashAdd(id){const p=data.flashPromos.find(x=>String(x.id)===String(id));if(!p||!flashValid(p))return note('Promoción agotada o vencida.');const prod=product(p.productId);if(!prod||!prod.active)return note('Producto no disponible.');s.cart.push({id:prod.id,remoteId:prod.remoteId,name:prod.name+' · Flash',price:Number(p.price),qty:1,obs:'Promoción flash '+p.id,origin:'Cliente QR',sent:false,flashId:p.id,promoId:p.id});note('Promoción agregada al pedido. Precio sujeto a confirmación al procesar la compra.');}
function flashAdmin(){const promos=data.flashPromos;const now=new Date();const local=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,16);return `<h3>Promociones Flash</h3><p class="muted">Crea ofertas de tiempo limitado. En esta demostración se muestran en el menú local; las notificaciones push reales todavía requieren servidor y autorización del cliente.</p><div class="card"><label>Platillo o bebida</label><select id="flashProduct">${data.products.filter(x=>x.active&&x.price!==null).map(x=>`<option value="${x.id}">${esc(x.name)} · ${money(x.price)}</option>`).join('')}</select><label>Precio promocional (MXN)</label><input id="flashPrice" type="number" min="0" step="0.01" placeholder="Ej. 49"><label>Inicia</label><input id="flashStart" type="datetime-local" value="${local}"><label>Termina</label><input id="flashEnd" type="datetime-local"><label>Unidades disponibles</label><input id="flashLimit" type="number" min="1" value="10"><label><input type="checkbox" id="flashNotify"> Solicitar envío de notificación cuando esté conectado el servicio push</label><div class="actions"><button class="primary" onclick="flashCreate()">Guardar promoción</button></div></div><h3>Promociones registradas</h3>${promos.map(p=>{const prod=product(p.productId);return `<div class="card row"><div><b>${esc(prod?.name||'Producto')}</b><br><small>${money(p.price)} · ${esc(new Date(p.start).toLocaleString('es-MX'))} a ${esc(new Date(p.end).toLocaleString('es-MX'))}</small><br><small>${p.enabled?(flashValid(p)?'Vigente':'Programada, vencida o agotada'):'Desactivada'} · ${p.notify?'Push pendiente de integración':'Sin push'}</small></div><div class="actions"><button onclick="flashToggle(${p.id})">${p.enabled?'Desactivar':'Activar'}</button><button onclick="flashDelete(${p.id})">Eliminar</button></div></div>`}).join('')||'<p class="muted">Aún no hay promociones.</p>'}`}
function flashCreate(){const productId=Number($('#flashProduct').value),price=Number($('#flashPrice').value),start=$('#flashStart').value,end=$('#flashEnd').value,limit=Number($('#flashLimit').value);const prod=product(productId);if(!prod||!Number.isFinite(price)||$('#flashPrice').value===''||price<0||price>=prod.price||!start||!end||new Date(end)<=new Date(start)||!Number.isInteger(limit)||limit<1)return note('Revisa precio promocional, fechas y unidades. El precio debe ser menor al normal.');data.flashPromos.push({id:Date.now(),productId,price,start,end,limit,used:0,enabled:true,notify:$('#flashNotify').checked});log('Promoción Flash creada: '+prod.name);save();note('Promoción guardada localmente. No se envió notificación push.');}
function flashToggle(id){const p=data.flashPromos.find(x=>x.id===id);if(p){p.enabled=!p.enabled;save();render()}}
function flashDelete(id){if(!confirm('¿Eliminar esta promoción?'))return;data.flashPromos=data.flashPromos.filter(x=>x.id!==id);save();render()}

function openInventory(){if(s.staffRole!=='Administrador')return note('Solo el administrador puede abrir el inventario.');s.adminTab='inventario';s.inventoryLoading=true;s.inventoryError='';render();void loadInventory();}
async function loadInventory(){if(!window.BD||!s.authVerified){s.inventoryLoading=false;s.inventoryError='Inicia sesión con el usuario autorizado de Doña Estela.';render();return;}s.inventoryLoading=true;s.inventoryError='';try{const result=await BD.getKitchenInventory();s.kitchenProducts=Array.isArray(result?.productos)?result.productos:[];s.ingredients=Array.isArray(result?.insumos)?result.insumos:[];s.ingredientMovements=Array.isArray(result?.movimientos)?result.movimientos:[];s.recipes=Array.isArray(result?.recetas)?result.recetas:[];s.inventoryLoaded=true;}catch(e){s.inventoryError=e?.message||'No se pudo consultar la despensa central.';}finally{s.inventoryLoading=false;if(s.view==='inventario')render();}}
async function saveInventoryMovement(){const productId=$('#inventoryProduct')?.value,type=$('#inventoryType')?.value,raw=$('#inventoryQuantity')?.value,quantity=Number(raw),reason=$('#inventoryReason')?.value.trim()||'',reference=$('#inventoryReference')?.value.trim()||'';if(!productId||!type||raw===''||!Number.isFinite(quantity)||(type==='ajuste'?quantity<0:quantity<=0))return note('Revisa el producto y la cantidad del movimiento.');const button=$('#inventorySave');if(button){button.disabled=true;button.textContent='Guardando…';}try{await BD.registerInventoryMovement(productId,type,quantity,reason,reference);s.notice='Movimiento guardado en el inventario central de Barrio Digital.';await loadInventory();}catch(e){note('No se guardó el movimiento: '+(e?.message||'Error de Supabase.'));}finally{if(button?.isConnected){button.disabled=false;button.textContent='Registrar movimiento';}}}
function inventoryUnit(u){return ({g:'gramos',ml:'mililitros',pieza:'piezas'})[u]||u||'';}
function openIngredientForm(id){s.ingredientEditing=id||'nuevo';render();}
async function saveIngredient(){const id=s.ingredientEditing&&s.ingredientEditing!=='nuevo'?s.ingredientEditing:null;const d={nombre:$('#ingredientName')?.value.trim(),categoria:$('#ingredientCategory')?.value.trim(),unidad_base:$('#ingredientUnit')?.value,stock_minimo:$('#ingredientMinimum')?.value||0,costo_por_unidad:$('#ingredientCost')?.value||null};if(!d.nombre)return note('Escribe el nombre del insumo.');try{await BD.saveIngredient(id,d);s.ingredientEditing=null;await loadInventory();note('Insumo guardado en la despensa central.');}catch(e){note('No se guardó el insumo: '+(e?.message||e));}}
async function saveIngredientMovement(){const id=$('#ingredientMoveId')?.value,type=$('#ingredientMoveType')?.value,raw=$('#ingredientMoveQty')?.value,q=Number(raw);if(!id||raw===''||!Number.isFinite(q)||(type==='ajuste'?q<0:q<=0))return note('Revisa el insumo y la cantidad.');try{await BD.moveIngredient(id,type,q,$('#ingredientMoveReason')?.value.trim(),$('#ingredientMoveReference')?.value.trim());await loadInventory();note('Movimiento de insumo registrado.');}catch(e){note('No se registró el movimiento: '+(e?.message||e));}}
function selectRecipeProduct(id){s.recipeProduct=id;const r=(s.recipes||[]).find(x=>String(x.producto_id)===String(id));s.recipeNotes=r?.notas||'';s.recipeDraft=(r?.ingredientes||[]).map(x=>({insumo_id:x.insumo_id,nombre:x.nombre,unidad_base:x.unidad_base,cantidad:x.cantidad}));render();}
function addRecipeLine(){const id=$('#recipeIngredient')?.value,q=Number($('#recipeQuantity')?.value),x=(s.ingredients||[]).find(i=>String(i.id)===String(id));if(!x||!Number.isFinite(q)||q<=0)return note('Selecciona un ingrediente y una cantidad mayor a cero.');const old=s.recipeDraft.find(i=>i.insumo_id===id);if(old)old.cantidad+=q;else s.recipeDraft.push({insumo_id:id,nombre:x.nombre,unidad_base:x.unidad_base,cantidad:q});render();}
function removeRecipeLine(i){s.recipeDraft.splice(i,1);render();}
async function saveRecipe(){const id=$('#recipeProduct')?.value;if(!id||!s.recipeDraft.length)return note('Selecciona un platillo y agrega sus ingredientes.');s.recipeNotes=$('#recipeNotes')?.value.trim()||'';try{await BD.saveRecipe(id,s.recipeDraft.map(x=>({insumo_id:x.insumo_id,cantidad:x.cantidad})),s.recipeNotes);await loadInventory();note('Receta guardada. El inventario descontará ingredientes al cobrar el platillo.');}catch(e){note('No se guardó la receta: '+(e?.message||e));}}
function inventoryView(){const items=s.ingredients||[],active=items.filter(x=>x.estado==='activo'),editing=(s.ingredients||[]).find(x=>String(x.id)===String(s.ingredientEditing)),low=active.filter(x=>Number(x.stock_actual)<=Number(x.stock_minimo)),products=s.kitchenProducts||[],moves=s.ingredientMovements||[];return `<section class="inventory-premium"><header class="inventory-hero"><span class="premium-kicker">DOÑA ESTELA · CONTROL DE COCINA</span><h2>Despensa & recetas</h2><p>Insumos medidos con precisión. Cada platillo puede descontar automáticamente sus ingredientes al cobrarse.</p></header><nav class="inventory-tabs"><button class="${s.inventoryTab==='insumos'?'active':''}" onclick="s.inventoryTab='insumos';render()">Despensa</button><button class="${s.inventoryTab==='recetas'?'active':''}" onclick="s.inventoryTab='recetas';render()">Recetas</button><button class="${s.inventoryTab==='movimientos'?'active':''}" onclick="s.inventoryTab='movimientos';render()">Movimientos</button></nav>${s.inventoryError?`<div class="notice warn">${esc(s.inventoryError)}</div>`:''}${s.inventoryLoading?'<div class="card">Consultando despensa…</div>':''}${s.inventoryTab==='insumos'?`<div class="inventory-overview"><div><small>Insumos activos</small><strong>${active.length}</strong></div><div><small>Por reabastecer</small><strong>${low.length}</strong></div><div><small>Recetas configuradas</small><strong>${(s.recipes||[]).length}</strong></div></div><div class="inventory-subhead"><div><span class="premium-kicker">ALMACÉN DE INGREDIENTES</span><h3>Existencias</h3><p>Unidades base: gramos, mililitros y piezas.</p></div><button class="inventory-add" onclick="openIngredientForm('nuevo')">＋ Nuevo insumo</button></div>${s.ingredientEditing?`<div class="inventory-editor"><h3>Registrar insumo</h3><div class="inventory-editor-grid"><label>Nombre<input id="ingredientName" value="${esc(editing?.nombre||'')}" placeholder="Jitomate, cebolla, crema…"></label><label>Categoría<input id="ingredientCategory" value="${esc(editing?.categoria||'')}" placeholder="Verduras, lácteos, carnes…"></label><label>Unidad base<select id="ingredientUnit"><option value="g" ${editing?.unidad_base==='g'?'selected':''}>Gramos (g)</option><option value="ml" ${editing?.unidad_base==='ml'?'selected':''}>Mililitros (ml)</option><option value="pieza" ${editing?.unidad_base==='pieza'?'selected':''}>Piezas</option></select></label><label>Stock mínimo<input id="ingredientMinimum" type="number" min="0" step=".001" value="${Number(editing?.stock_minimo||0)}"></label><label>Costo por unidad base (opcional)<input id="ingredientCost" type="number" min="0" step=".00001" value="${editing?.costo_por_unidad??''}" placeholder="Costo por gramo/ml/pieza"></label></div><div class="inventory-editor-actions"><button onclick="s.ingredientEditing=null;render()">Cancelar</button><button class="inventory-primary" onclick="saveIngredient()">Guardar insumo</button></div></div>`:''}<div class="ingredient-grid">${active.map(x=>`<article class="ingredient-card"><div><span class="ingredient-category">${esc(x.categoria||'DESPENSA')}</span><h4>${esc(x.nombre)}</h4><small>Actualizado ${x.actualizado_en?new Date(x.actualizado_en).toLocaleDateString('es-MX'):'—'}</small></div><div class="ingredient-stock ${Number(x.stock_actual)<=Number(x.stock_minimo)?'low':''}"><strong>${Number(x.stock_actual).toLocaleString('es-MX',{maximumFractionDigits:3})}</strong><small>${inventoryUnit(x.unidad_base)}</small></div><div class="ingredient-card-actions"><button onclick="openIngredientForm('${x.id}')">Editar ficha</button><button onclick="document.getElementById('ingredientMoveId').value='${x.id}';document.getElementById('ingredientMoveQty').focus()">Registrar movimiento</button></div></article>`).join('')||'<div class="inventory-empty"><strong>Tu despensa comienza aquí</strong><span>Agrega jitomate, cebolla, crema, chile, jamón, carne y los ingredientes que utiliza la cocina.</span></div>'}</div>${active.length?`<div class="inventory-editor"><h3>Movimiento de despensa</h3><div class="inventory-editor-grid"><label>Insumo<select id="ingredientMoveId">${active.map(x=>`<option value="${x.id}">${esc(x.nombre)} · ${Number(x.stock_actual).toLocaleString('es-MX')} ${x.unidad_base}</option>`).join('')}</select></label><label>Movimiento<select id="ingredientMoveType"><option value="entrada">Entrada / compra</option><option value="salida">Salida / merma</option><option value="ajuste">Ajuste de existencia</option></select></label><label>Cantidad<input id="ingredientMoveQty" type="number" min="0" step=".001" placeholder="Cantidad"></label><label>Motivo<input id="ingredientMoveReason" placeholder="Compra, merma, conteo…"></label><label>Referencia<input id="ingredientMoveReference" placeholder="Factura o nota (opcional)"></label></div><div class="inventory-editor-actions"><button class="inventory-primary" onclick="saveIngredientMovement()">Guardar movimiento</button></div><p class="inventory-footnote">En Ajuste escribe la existencia final. Las salidas manuales no pueden superar la existencia disponible.</p></div>`:''}`:''}${s.inventoryTab==='recetas'?`<div class="inventory-subhead"><div><span class="premium-kicker">FICHAS DE PREPARACIÓN</span><h3>Recetas por platillo</h3><p>Define cuánto consume cada porción vendida.</p></div></div><div class="inventory-editor"><label>Platillo del catálogo<select id="recipeProduct" onchange="selectRecipeProduct(this.value)"><option value="">Selecciona un platillo</option>${products.map(p=>`<option value="${p.id}" ${String(s.recipeProduct)===String(p.id)?'selected':''}>${esc(p.nombre)}</option>`).join('')}</select></label><div class="inventory-editor-grid recipe-add-grid"><label>Ingrediente<select id="recipeIngredient">${active.map(x=>`<option value="${x.id}">${esc(x.nombre)} (${x.unidad_base})</option>`).join('')}</select></label><label>Cantidad por porción<input id="recipeQuantity" type="number" min=".001" step=".001" placeholder="Ej. 35"></label><button class="inventory-primary" onclick="addRecipeLine()" ${!active.length?'disabled':''}>＋ Agregar ingrediente</button></div><div class="recipe-lines">${s.recipeDraft.map((x,i)=>`<div><span>${esc(x.nombre)}</span><strong>${Number(x.cantidad).toLocaleString('es-MX',{maximumFractionDigits:3})} ${x.unidad_base}</strong><button onclick="removeRecipeLine(${i})">×</button></div>`).join('')||'<p class="inventory-footnote">Selecciona un platillo y agrega sus ingredientes.</p>'}</div><label>Notas de preparación<textarea id="recipeNotes" rows="2" placeholder="Preparación o indicaciones…">${esc(s.recipeNotes||'')}</textarea></label><div class="inventory-editor-actions"><button class="inventory-primary" onclick="saveRecipe()" ${!s.recipeDraft.length?'disabled':''}>Guardar receta</button></div></div><div class="recipe-catalog"><h3>Recetas registradas</h3>${(s.recipes||[]).map(r=>`<article><strong>${esc(r.producto_nombre)}</strong><small>${(r.ingredientes||[]).map(x=>esc(x.nombre)+' '+Number(x.cantidad).toLocaleString('es-MX')+' '+x.unidad_base).join(' · ')}</small></article>`).join('')||'<p class="inventory-footnote">Aún no hay recetas configuradas.</p>'}</div><p class="inventory-footnote">El descuento automático ocurre al registrar el cobro. Si un insumo queda por debajo de cero, aparecerá como faltante para corregir el inventario.</p>`:''}${s.inventoryTab==='movimientos'?`<div class="inventory-subhead"><div><span class="premium-kicker">TRAZABILIDAD</span><h3>Historial de despensa</h3></div></div><div class="inventory-movement-list">${moves.map(m=>`<article><div><strong>${esc(m.insumo_nombre)}</strong><small>${esc(m.tipo.replace('_',' '))} · ${m.creado_en?new Date(m.creado_en).toLocaleString('es-MX'):'—'}</small></div><b>${Number(m.cantidad).toLocaleString('es-MX',{maximumFractionDigits:3})} ${m.unidad_base}</b><span>${Number(m.existencia_anterior).toLocaleString('es-MX')} → ${Number(m.existencia_nueva).toLocaleString('es-MX')}</span><small>${esc(m.motivo||m.referencia||'—')}</small></article>`).join('')||'<div class="inventory-empty">Todavía no hay movimientos registrados.</div>'}</div>`:''}</section>`;}
async function loadCatalog(){
 if(!s.authVerified||!window.BD)return;
 s.catalogLoading=true;s.catalogError='';render();
 try{
  const panel=await BD.getCatalogPanel();
  let imageRows=[];
  try{imageRows=await BD.getPromotionImages();}catch(_e){}
  const imageMap=new Map((Array.isArray(imageRows)?imageRows:[]).map(x=>[x.id,x.imagen_ruta]));
  panel.promociones=(panel.promociones||[]).map(x=>({...x,imagen_ruta:imageMap.get(x.id)||null}));
  s.catalogData=panel;
  if(!s.catalogSelectedProduct||!(panel.productos||[]).some(x=>x.id===s.catalogSelectedProduct))s.catalogSelectedProduct=panel.productos?.[0]?.id||null;
  const productImages={};
  await Promise.all((panel.productos||[]).map(async p=>{
   const main=(p.imagenes||[]).find(x=>x.es_principal)||(p.imagenes||[])[0];
   if(main?.ruta_storage){try{productImages[p.id]=await BD.signCatalogImage(main.ruta_storage)}catch(_e){}}
  }));
  const promotionImages={};
  await Promise.all((panel.promociones||[]).map(async p=>{
   if(p.imagen_ruta){try{promotionImages[p.id]=await BD.signCatalogImage(p.imagen_ruta)}catch(_e){}}
  }));
  s.catalogImageUrls=productImages;s.promoImageUrls=promotionImages;
 }catch(e){s.catalogError=e?.message||'No se pudo consultar Catálogos en Supabase.';}
 finally{s.catalogLoading=false;if(s.view==='catalogos')render();}
}
function selectCatalogProduct(id){s.catalogSelectedProduct=id||null;render();}
async function saveCentralCatalogProduct(){
 const p=(s.catalogData?.productos||[]).find(x=>x.id===s.catalogSelectedProduct);
 const name=$('#catalogProductName')?.value.trim(),category=$('#catalogProductCategory')?.value||null,priceRaw=$('#catalogProductPrice')?.value||'';
 const price=priceRaw===''?0:Number(priceRaw);
 if(!name||!Number.isFinite(price)||price<0)return note('Revisa nombre y precio del producto.');
 const published=$('#catalogProductPublished')?.checked||false;
 if(published&&!p?.imagenes?.length&&!s.catalogImageUrls[p?.id])return note('Primero sube una fotografía antes de publicar el producto.');
 s.catalogSaving=true;
 try{
  const id=await BD.saveCatalogProduct(p?.id||null,{nombre:name,categoria_id:category,descripcion:$('#catalogProductDescription')?.value.trim()||'',precio:price,unidad_medida:$('#catalogProductUnit')?.value||'pieza',sku:$('#catalogProductSku')?.value.trim()||'',codigo_barras:$('#catalogProductBarcode')?.value.trim()||'',precio_mayoreo:$('#catalogProductWholesalePrice')?.value||null,minimo_mayoreo:$('#catalogProductWholesaleMinimum')?.value||null});
  await BD.setCatalogProductState(id,$('#catalogProductActive')?.checked?'activo':'inactivo');
  if(s.catalogData?.permisos?.catalogos_publicar)await BD.setCatalogProductPublished(id,published);
  s.catalogSelectedProduct=id;await loadCatalog();note('Producto guardado en el catálogo central.');
 }catch(e){note('No se guardó el producto: '+(e?.message||e));}
 finally{s.catalogSaving=false;}
}
async function uploadCatalogProductPhoto(){
 const p=(s.catalogData?.productos||[]).find(x=>x.id===s.catalogSelectedProduct),file=$('#catalogProductPhoto')?.files?.[0];
 if(!p?.id)return note('Guarda primero el producto para asignarle su fotografía.');
 if(!file)return note('Selecciona una fotografía desde el celular o la computadora.');
 try{await BD.uploadCatalogImage(p.id,file,p.nombre);await loadCatalog();note('Fotografía subida y vinculada al producto.');}
 catch(e){note('No se pudo subir la fotografía: '+(e?.message||e));}
}
async function toggleCatalogProductPublished(id,published){
 try{if(published){const p=(s.catalogData?.productos||[]).find(x=>x.id===id);if(!p?.imagenes?.length&&!s.catalogImageUrls[id])return note('Sube una fotografía antes de publicar.');}
 await BD.setCatalogProductPublished(id,published);await loadCatalog();note(published?'Producto publicado en el menú.':'Producto retirado del menú público.');}
 catch(e){note('No se pudo cambiar la publicación: '+(e?.message||e));}
}
async function saveFlashPromotion(){
 const productId=$('#flashProductCentral')?.value,product=(s.catalogData?.productos||[]).find(x=>x.id===productId);
 const name=$('#flashName')?.value.trim(),price=Number($('#flashPriceCentral')?.value),start=$('#flashStartCentral')?.value,end=$('#flashEndCentral')?.value,limit=Number($('#flashLimitCentral')?.value||0);
 const file=$('#flashPhotoCentral')?.files?.[0];
 if(!product||!name||!Number.isFinite(price)||price<=0||price>=Number(product.precio)||!start||!end||new Date(end)<=new Date(start)||!Number.isInteger(limit)||limit<1)return note('Revisa producto, nombre, precio, vigencia y unidades. El precio flash debe ser menor al normal.');
 const startDate=new Date(start),endDate=new Date(end),state=startDate>new Date()?'programada':'activa';
 const dataPromo={codigo:($('#flashCodeCentral')?.value.trim()||('FLASH-'+Date.now())).toUpperCase(),nombre:name,descripcion:$('#flashDescriptionCentral')?.value.trim()||'',tipo_promocion:'precio_especial',valor:price,compra_minima:0,fecha_inicio:startDate.toISOString(),fecha_fin:endDate.toISOString(),dias_semana:[],limite_usos_total:limit,limite_usos_cliente:null,combinable:false,estado:state,productos:[productId]};
 try{
  const id=await BD.savePromotion(null,dataPromo);
  if(file)await BD.uploadPromotionImage(id,productId,file);
  await loadCatalog();note(file?'Promoción Flash y fotografía guardadas.':'Promoción Flash guardada.');
 }catch(e){note('La promoción no se completó: '+(e?.message||e));}
}
async function uploadExistingPromotionPhoto(id,productId){const file=$('#promoPhoto-'+id)?.files?.[0];if(!file)return note('Selecciona la fotografía de la promoción.');try{await BD.uploadPromotionImage(id,productId,file);await loadCatalog();note('Fotografía de promoción actualizada.');}catch(e){note('No se pudo subir la fotografía: '+(e?.message||e));}}
async function changeFlashPromotionState(id,state){try{await BD.setPromotionState(id,state);await loadCatalog();note('Estado de promoción actualizado.');}catch(e){note('No se pudo actualizar la promoción: '+(e?.message||e));}}
function catalogosView(){
 const d=s.catalogData||{},products=d.productos||[],categories=d.categorias||[],promos=d.promociones||[],p=products.find(x=>x.id===s.catalogSelectedProduct),perm=d.permisos||{};
 const canEdit=perm.catalogos_editar===true,canPublish=perm.catalogos_publicar===true,canPromo=perm.promociones_gestionar===true;
 const localStart=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,16);
 return `<section class="catalog-premium"><header class="catalog-hero"><span class="premium-kicker">DOÑA ESTELA · IDENTIDAD Y MENÚ</span><h2>Catálogos</h2><p>Administra platillos, precios, descripciones, fotografías y promociones desde el mismo espacio.</p></header>
 <nav class="catalog-tabs"><button class="${s.catalogTab==='productos'?'active':''}" onclick="s.catalogTab='productos';render()">Menú & productos</button><button class="${s.catalogTab==='promociones'?'active':''}" onclick="s.catalogTab='promociones';render()">Promociones Flash</button></nav>
 ${s.catalogError?`<div class="notice warn">${esc(s.catalogError)}</div>`:''}${s.catalogLoading?'<div class="card">Sincronizando catálogo central…</div>':''}
 ${s.catalogTab==='productos'?`<div class="catalog-product-layout"><aside class="catalog-product-list"><div class="catalog-list-heading"><div><small>MENÚ CENTRAL</small><strong>${products.length} productos</strong></div><button onclick="selectCatalogProduct(null)">＋ Nuevo</button></div>${products.map(x=>`<button class="catalog-product-option ${p?.id===x.id?'selected':''}" onclick="selectCatalogProduct('${x.id}')"><span>${esc(x.nombre)}</span><small>${esc(categories.find(c=>c.id===x.categoria_id)?.nombre||'Sin categoría')} · ${x.publicado?'Publicado':'Borrador'}</small><b>${money(x.precio)}</b></button>`).join('')}</aside>
 <article class="catalog-editor"><div class="catalog-editor-heading"><div><span class="premium-kicker">FICHA DEL PRODUCTO</span><h3>${p?esc(p.nombre):'Nuevo producto'}</h3></div>${p?`<span class="catalog-state ${p.publicado?'published':''}">${p.publicado?'En menú':'Borrador'}</span>`:''}</div>
 <label>Nombre<input id="catalogProductName" value="${esc(p?.nombre||'')}" placeholder="Nombre del platillo"></label>
 <div class="catalog-editor-grid"><label>Categoría<select id="catalogProductCategory"><option value="">Sin categoría</option>${categories.filter(c=>c.estado==='activa').map(c=>`<option value="${c.id}" ${p?.categoria_id===c.id?'selected':''}>${esc(c.nombre)}</option>`).join('')}</select></label><label>Precio (MXN)<input id="catalogProductPrice" type="number" min="0" step=".01" value="${p?.precio??''}" placeholder="0.00"></label><label>Unidad de venta<input id="catalogProductUnit" value="${esc(p?.unidad_medida||'pieza')}"></label><label>SKU (opcional)<input id="catalogProductSku" value="${esc(p?.sku||'')}"></label><label>Código de barras<input id="catalogProductBarcode" value="${esc(p?.codigo_barras||'')}"></label><label>Precio de mayoreo (opcional)<input id="catalogProductWholesalePrice" type="number" min="0" step=".01" value="${p?.precio_mayoreo??''}"></label><label>Mínimo de mayoreo (opcional)<input id="catalogProductWholesaleMinimum" type="number" min="1" step="1" value="${p?.minimo_mayoreo??''}"></label></div>
 <label>Descripción<textarea id="catalogProductDescription" rows="3" placeholder="Describe ingredientes, preparación o acompañamientos…">${esc(p?.descripcion||'')}</textarea></label>
 <div class="catalog-photo-area">${p&&s.catalogImageUrls[p.id]?`<img src="${esc(s.catalogImageUrls[p.id])}" alt="Fotografía de ${esc(p.nombre)}">`:'<div class="catalog-photo-empty">La fotografía principal aparecerá aquí</div>'}<div><strong>Fotografía del producto</strong><small>JPG, PNG o WebP · Máximo 8 MB · Puedes tomarla con el celular.</small><input id="catalogProductPhoto" type="file" accept="image/jpeg,image/png,image/webp" capture="environment"><button onclick="uploadCatalogProductPhoto()" ${!p||!canEdit?'disabled':''}>Subir fotografía</button></div></div>
 <div class="catalog-publish-row"><label><input id="catalogProductActive" type="checkbox" ${!p||p.estado==='activo'?'checked':''}> Producto activo</label><label><input id="catalogProductPublished" type="checkbox" ${p?.publicado?'checked':''} ${!canPublish?'disabled':''}> Mostrar en menú público</label></div>
 <div class="catalog-actions"><button class="catalog-save" onclick="saveCentralCatalogProduct()" ${!canEdit||s.catalogSaving?'disabled':''}>${s.catalogSaving?'Guardando…':'Guardar producto'}</button>${p&&canPublish?`<button onclick="toggleCatalogProductPublished('${p.id}',${!p.publicado})">${p.publicado?'Retirar del menú':'Publicar producto'}</button>`:''}</div>
 <p class="catalog-footnote">El producto solo aparece en el menú público cuando está activo, publicado y tiene precio válido. Las fotografías se almacenan de forma privada y se muestran mediante enlaces temporales seguros.</p>
 </article></div>`:''}
 ${s.catalogTab==='promociones'?`<div class="catalog-promo-layout"><div class="catalog-promo-intro"><span class="premium-kicker">OFERTAS CON VIGENCIA</span><h3>Promociones Flash</h3><p>Precio especial por tiempo y unidades limitadas. La vigencia y el descuento se validan nuevamente al enviar el pedido.</p></div>
 ${canPromo?`<div class="catalog-promo-form"><h3>Crear promoción</h3><div class="catalog-editor-grid"><label>Código<input id="flashCodeCentral" placeholder="FLASH-DOÑA-ESTELA"></label><label>Nombre<input id="flashName" placeholder="Especial de la casa"></label><label>Platillo<select id="flashProductCentral">${products.filter(x=>x.estado==='activo'&&Number(x.precio)>0).map(x=>`<option value="${x.id}">${esc(x.nombre)} · ${money(x.precio)}</option>`).join('')}</select></label><label>Precio Flash<input id="flashPriceCentral" type="number" min=".01" step=".01" placeholder="Precio especial"></label><label>Inicia<input id="flashStartCentral" type="datetime-local" value="${localStart}"></label><label>Termina<input id="flashEndCentral" type="datetime-local"></label><label>Unidades disponibles<input id="flashLimitCentral" type="number" min="1" step="1" value="20"></label></div><label>Descripción<textarea id="flashDescriptionCentral" rows="2" placeholder="Detalle breve de la oferta…"></textarea></label><label class="promo-photo-label">Fotografía de la promoción<input id="flashPhotoCentral" type="file" accept="image/jpeg,image/png,image/webp" capture="environment"></label><button class="catalog-save" onclick="saveFlashPromotion()">Guardar Promoción Flash</button></div>`:''}
 <div class="catalog-promo-list"><h3>Promociones registradas</h3>${promos.map(x=>`<article class="catalog-promo-card">${s.promoImageUrls[x.id]?`<img src="${esc(s.promoImageUrls[x.id])}" alt="${esc(x.nombre)}">`:''}<div><strong>${esc(x.nombre)}</strong><small>${esc(x.codigo)} · ${money(x.valor)} · ${esc(x.tipo_promocion)}</small><small>${esc(new Date(x.fecha_inicio).toLocaleString('es-MX'))} — ${esc(new Date(x.fecha_fin).toLocaleString('es-MX'))}</small><small>${Number(x.usos_realizados||0)} / ${x.limite_usos_total??'∞'} usos · ${esc(x.estado)}</small></div><div class="catalog-promo-actions"><button onclick="changeFlashPromotionState('${x.id}','${x.estado==='activa'?'pausada':'activa'}')" ${!canPromo?'disabled':''}>${x.estado==='activa'?'Pausar':'Activar'}</button>${canPromo&&x.productos?.length?`<label class="promo-photo-replace">Cambiar foto<input id="promoPhoto-${x.id}" type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onchange="uploadExistingPromotionPhoto('${x.id}','${x.productos[0]}')"></label>`:''}</div></article>`).join('')||'<p class="catalog-footnote">Aún no hay promociones registradas.</p>'}</div></div>`:''}
 </section>`;
}
async function loadReports(){if(!s.authVerified||!window.BD)return;s.reportLoading=true;s.reportError='';if(!s.reportFrom||!s.reportTo){const fmt=d=>new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);s.reportTo=fmt(new Date());s.reportFrom=fmt(new Date(Date.now()-29*86400000));}render();try{s.reportData=await BD.getReports(s.reportFrom,s.reportTo);}catch(e){s.reportError=e?.message||'No se pudieron consultar los reportes.';}finally{s.reportLoading=false;if(s.view==='reportes')render();}}
function reportsView(){const d=s.reportData||{},pay=d.pagos||[],top=d.mas_vendidos||[],days=d.por_dia||[];const max=Math.max(1,...days.map(x=>Number(x.total||0)));return `<section class="reports-workspace"><header class="reports-hero"><span class="premium-kicker">DOÑA ESTELA · INTELIGENCIA DE NEGOCIO</span><h2>Reportes & resultados</h2><p>Ventas cobradas, formas de pago y platillos con mayor movimiento.</p></header><div class="reports-filter"><label>Desde<input id="reportFrom" type="date" value="${esc(s.reportFrom)}" onchange="s.reportFrom=this.value"></label><label>Hasta<input id="reportTo" type="date" value="${esc(s.reportTo)}" onchange="s.reportTo=this.value"></label><button onclick="loadReports()" ${s.reportLoading?'disabled':''}>Actualizar reporte</button></div>${s.reportError?`<div class="notice warn">${esc(s.reportError)}</div>`:''}${s.reportLoading?'<div class="card">Calculando resultados…</div>':`<div class="reports-stats"><article><small>Ventas completadas</small><strong>${Number(d.ventas||0)}</strong></article><article><small>Venta total</small><strong>${money(d.total||0)}</strong></article><article><small>Ticket promedio</small><strong>${money(d.ticket_promedio||0)}</strong></article></div><div class="report-payment-list"><h3>Formas de pago</h3>${pay.map(x=>`<article><span>${esc(x.metodo)}</span><b>${money(x.total)}</b></article>`).join('')||'<p class="inventory-footnote">Sin cobros en el periodo.</p>'}</div><div class="report-top-list"><h3>Platillos más vendidos</h3>${top.map(x=>`<article><span>${esc(x.producto)} · ${Number(x.cantidad).toLocaleString('es-MX')}</span><b>${money(x.total)}</b></article>`).join('')||'<p class="inventory-footnote">Sin ventas en el periodo.</p>'}</div><div class="report-top-list"><h3>Ventas por día</h3>${days.map(x=>`<article class="report-day"><span>${new Date(x.fecha+'T12:00:00').toLocaleDateString('es-MX',{day:'2-digit',month:'short'})} · ${Number(x.ventas)} ventas</span><div><i style="width:${Math.max(2,Number(x.total)/max*100)}%"></i></div><b>${money(x.total)}</b></article>`).join('')||'<p class="inventory-footnote">Sin actividad en el periodo.</p>'}</div>`}</section>`;}
async function loadQrTables(){if(!s.authVerified||!window.BD)return;s.qrError='';try{const rows=await BD.getQrTables();s.qrTables=Array.isArray(rows)?rows:[];s.qrLoaded=true;}catch(e){s.qrError=e?.message||'No se pudieron consultar los QR.';s.qrLoaded=true;}finally{if(s.view==='qr')render();}}
function qrView(){const base=data.settings.baseUrl||window.BD?.cfg?.publicMenuUrl||'';return `<section class="qr-workspace"><header class="qr-hero"><span class="premium-kicker">DOÑA ESTELA · EXPERIENCIA EN MESA</span><h2>QR de cada mesa</h2><p>El cliente escanea, consulta el menú y envía su consumo directamente a la cuenta de su mesa.</p></header><div class="qr-config"><label>Dirección pública del menú<input id="baseUrl" type="url" value="${esc(base)}" placeholder="https://…"></label><button onclick="saveBaseUrl()">Guardar dirección</button><button class="qr-print" onclick="window.print()">Imprimir todos los QR</button></div>${s.qrError?`<div class="notice warn">${esc(s.qrError)}</div>`:''}${!s.qrLoaded?'<div class="card">Consultando códigos seguros de las mesas…</div>':`<div class="qr-grid">${s.qrTables.map(x=>{const url=qrUrl(x.numero);return `<article class="qr-card"><span class="premium-kicker">DOÑA ESTELA</span><h3>Mesa ${x.numero}</h3><img loading="lazy" src="https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=12&data=${encodeURIComponent(url)}" alt="Código QR de Mesa ${x.numero}"><small>${esc(x.zona||'Salón')} · Escanea para ordenar</small><a href="${esc(url)}" target="_blank" rel="noopener">Abrir enlace de esta mesa</a></article>`}).join('')}</div>`}</section>`;}
function adminContent(){let a=s.adminTab,opened=data.tables.filter(t=>t.open),sales=data.sales||[];if(a==='inventario')return inventoryView();if(a==='inicio')return `<div class="stats">${[['Ventas',money(sales.reduce((v,x)=>v+x.amount,0))],['Pedidos',data.orders.length],['Mesas abiertas',opened.length+' / '+data.tables.length],['Por confirmar',data.orders.filter(o=>o.status==='Por confirmar'&&!o.paid).length]].map(([k,v])=>`<div class="card"><small>${k}</small><strong>${v}</strong></div>`).join('')}</div><h3>Mesas / Cuentas abiertas</h3>${opened.map(t=>`<div class="card row"><span>Mesa ${t.number}</span><b>${money(bill(t))}</b><button onclick="s.selected=${t.number};s.adminTab='cuentas';render()">Ver</button></div>`).join('')|| (s.syncStatus==='error'?'<p class="muted">No se pudo confirmar el estado de las mesas. Revisa el mensaje de sincronización.</p>':'<p class="muted">Sin cuentas abiertas en Supabase</p>')}`;
if(a==='cuentas'){let t=table(s.selected);return `${tableButtons()}<div class="card"><h3>Mesa ${t.number}</h3>${t.items.map((x,i)=>`<div class="row orderline"><span>${i+1}. ${esc(x.name)} ${x.gift?'· Cortesía':''}</span><b>${money(x.gift?0:x.price*x.qty)}</b></div>`).join('')}<hr class="divider"><div class="row"><b>Total</b><b>${money(bill(t))}</b></div><div class="actions"><button class="primary" onclick="orderEntryFor(s.selected)">+ Agregar platillos</button><button onclick="adjust('discount')">Descuento</button><button onclick="adjust('price')">Cambiar precio</button><button onclick="adjust('gift')">Cortesía</button><button onclick="adjust('addgift')">+ Platillo regalo</button><button onclick="adjust('free')">Cuenta en $0</button><button onclick="adjust('restore')">Restaurar</button></div><p class="muted">Los ajustes quedan registrados en la actividad.</p></div>`}
if(a==='pedidos')return caja();if(a==='actividad')return `<h3>Actividad reciente</h3>${data.events.map(x=>`<div class="card small">${esc(x.time)} · ${esc(x.text)}</div>`).join('')||'Sin actividad'}`;
if(a==='flash')return flashAdmin();
if(a==='productos')return `<h3>Editar menú y productos</h3><div class="card"><label>Producto</label><select id="editProduct" onchange="fillProduct()">${data.products.map(x=>`<option value="${x.id}">${esc(x.cat)} · ${esc(x.name)}</option>`).join('')}</select><label>Nombre</label><input id="editName"><label>Precio (dejar vacío si está por confirmar)</label><input id="editPrice" type="number" min="0"><label>Descripción</label><input id="editDesc"><label>Categoría</label><input id="editCat"><label>Imagen de muestra</label><select id="editImage">${['agua','agua_jamaica','arroz_espagueti','cafe','chilaquiles','chocomilk','desayuno_completo','enchiladas','flautas','guiso_pollo','guiso_res','huevos_estrellados','huevos_revueltos','jugo_combinado','jugo_naranja','jugo_verde','jugo_zanahoria','licuado_fresa','menudo','omelette','platillo_01','platillo_02','platillo_03','platillo_04','platillo_05','platillo_06','platillo_07','platillo_08','platillo_09','platillo_10','platillo_11','platillo_12','platillo_13','platillo_14','platillo_15','platillo_16','platillo_17','platillo_18','platillo_19','platillo_20','platillo_21','platillo_22','platillo_23','platillo_24','platillo_25','platillo_26','platillo_27','platillo_28','platillo_29','platillo_30','platillo_31','platillo_32','platillo_33','platillo_34','platillo_35','platillo_36','platillo_dia','pozole','refresco','sopes','torta','torta_chilanga','torta_huevo','torta_jamon','torta_pollo','tostada'].map(x=>`<option value="${x}">${x}</option>`).join('')}</select><label><input type="checkbox" id="editActive"> Disponible</label><div class="actions"><button class="primary" onclick="saveProduct()">Guardar cambios</button><button onclick="newProduct()">+ Nuevo producto</button></div></div>`;
if(a==='clientes')return `<h3>Clientes registrados</h3>${data.orders.filter(x=>x.name).map(x=>`<div class="card row"><span>${esc(x.name)}<br><small>${esc(x.phone)}</small></span><small>${esc(x.folio)}</small></div>`).join('')||'<p class="muted">Sin clientes todavía</p>'}`;
if(a==='reportes')return `<h3>Ventas registradas</h3><div class="card"><b>Total: ${money(sales.reduce((v,x)=>v+x.amount,0))}</b></div>${sales.map(x=>`<div class="card row"><span>${esc(x.label)}<br><small>${esc(x.method)} · ${esc(x.time)}</small></span><b>${money(x.amount)}</b></div>`).join('')||'<p class="muted">Sin ventas todavía</p>'}`;
if(a==='qr')return `<h3>Mesas y QR</h3><p class="muted">Cada mesa tiene un enlace fijo. La cuenta se abre con el primer pedido.</p>${tableButtons()}${newTableForm()}<div class="card"><h3>QR de Mesa ${s.selected}</h3><label>Dirección pública del menú</label><input id="baseUrl" placeholder="https://tu-dominio.com/" value="${esc(data.settings.baseUrl)}"><button onclick="saveBaseUrl()">Guardar dirección</button>${data.settings.baseUrl?`<p class="small">Enlace: ${esc(qrUrl(s.selected))}</p><img style="max-width:180px;display:block;margin:12px auto" src="https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(qrUrl(s.selected))}" alt="QR Mesa ${s.selected}"><button onclick="window.print()">Imprimir</button><p class="muted">La imagen QR requiere internet para cargarse; el enlace solo funcionará cuando el menú esté publicado.</p>`:'<p class="muted">Configura la URL pública para generar el QR.</p>'}</div>`;
if(a==='permisos')return `<h3>Permisos por usuario</h3><p class="muted">Vista de preparación. La autorización real debe validarse con Supabase Auth y políticas de servidor; no se habilitan accesos con casillas locales.</p><div class="card"><label>Perfil</label><select><option>Mesera</option><option>Cajera</option><option>Administrador</option></select>${['Abrir mesas','Agregar consumos','Registrar mostrador','Cobrar','Aplicar descuentos','Cambiar precios','Dar cortesías','Generar QR','Editar productos','Consultar reportes','Acceder a Inventario Barrio Digital'].map(x=>`<label><input type="checkbox"> ${x}</label>`).join('')}<button disabled>Guardar permisos (requiere servidor)</button></div>`;
return `<h3>Configuración del negocio</h3><div class="card">${[['name','Nombre'],['address','Domicilio'],['phone','Teléfono / WhatsApp'],['facebook','Facebook (URL)'],['instagram','Instagram (URL)'],['tiktok','TikTok (URL)']].map(([k,label])=>`<label>${label}</label><input id="setting_${k}" value="${esc(data.settings[k]||'')}">`).join('')}<button class="primary" onclick="saveSettings()">Guardar configuración</button></div>`}
function adjust(type){return note('Los ajustes, cortesías y descuentos aún no están conectados a Supabase; no se guardó ningún cambio.');let t=table(s.selected);if(!t.open)return note('Selecciona una mesa abierta.');let old=total(t.items);if(type==='discount'){let v=Number(prompt('Descuento en pesos:','20'));if(Number.isFinite(v)&&v>=0)t.adjust=Math.min(old,v)}if(type==='free')t.adjust=old;if(type==='restore'){t.adjust=0;t.items.forEach(x=>x.gift=false)}if(type==='gift'||type==='price'){let i=Number(prompt('Número de producto en la lista:','1'))-1;if(!t.items[i])return;if(type==='gift')t.items[i].gift=true;else{let v=Number(prompt('Nuevo precio:',t.items[i].price));if(!Number.isFinite(v)||v<0)return;t.items[i].price=v}}if(type==='addgift'){let p=data.products.find(x=>x.price!==null);let name=prompt('Nombre del platillo o bebida de regalo:',p.name);if(name)t.items.push({name,price:0,qty:1,gift:true,origin:'Administrador',sent:true})}log('Administrador · Mesa '+t.number+' · ajuste '+type+' · '+money(old)+' → '+money(bill(t)));save();render()}
function fillProduct(){let p=product($('#editProduct').value);if(!p)return;$('#editName').value=p.name;$('#editPrice').value=p.price??'';$('#editDesc').value=p.description;$('#editCat').value=p.cat;$('#editImage').value=p.image;$('#editActive').checked=p.active}
function saveProduct(){let p=product($('#editProduct').value);p.name=$('#editName').value.trim();const remoteCategory=(window.BD_CATEGORIAS||[]).find(x=>x.nombre===$('#editCat').value.trim());if(remoteCategory)p.categoryId=remoteCategory.id;p.price=$('#editPrice').value.trim()===''?null:Number($('#editPrice').value);p.description=$('#editDesc').value.trim();p.cat=$('#editCat').value.trim();p.image=$('#editImage').value;p.active=$('#editActive').checked;if(p.active&&(p.price===null||!p.image)){p.active=false;note('Producto guardado como borrador: necesita precio y fotografía para publicarse.')}log('Producto editado: '+p.name);save();if(s.authVerified&&p.remoteId&&window.BD){BD.patchProduct(p).then(()=>note('Producto guardado en Barrio Digital Catálogos.')).catch(e=>note('Solo se guardó localmente: Supabase rechazó el cambio: '+e.message))}else note('Producto actualizado SOLAMENTE en esta demostración local.')}
function newProduct(){let name=prompt('Nombre del nuevo producto o postre:');if(!name||!name.trim())return;let cat=prompt('Categoría (Desayunos, Comidas, Cocina económica, Tortas, Bebidas, Pozole y menudo, Postres):','Postres');if(!cat||!cat.trim())return;let id=Math.max(0,...data.products.map(x=>x.id))+1;data.products.push({id,cat:cat.trim(),name:name.trim(),price:null,image:'',description:'',active:false});save();render();$('#editProduct').value=id;fillProduct();note('Producto creado como borrador. Asigna fotografía y precio, luego activa Disponible.')}
function saveSettings(){Object.keys(data.settings).filter(k=>$('#setting_'+k)).forEach(k=>data.settings[k]=$('#setting_'+k).value.trim());save();note('Configuración guardada localmente.')}
function saveBaseUrl(){const value=$('#baseUrl')?.value.trim()||window.BD?.cfg?.publicMenuUrl||'';if(!/^https:\/\//i.test(value))return note('La dirección pública debe comenzar con https://');data.settings.baseUrl=value.replace(/\/+$/,'');save();note('Dirección pública guardada.');render();}
function qrUrl(n){const base=(data.settings.baseUrl||window.BD?.cfg?.publicMenuUrl||'').replace(/\/+$/,'');const row=(s.qrTables||[]).find(x=>Number(x.numero)===Number(n));return base+'/?mesa='+Number(n)+'&qr='+encodeURIComponent(row?.qr_token||'')}
// V20: Supabase es la fuente única para TODAS las pantallas del personal.
// No mostrar como disponibles mesas guardadas en el navegador mientras falte la sincronización.
let lastRemoteTablesSnapshot='',latestTableRequest=0,latestTableApplied=0,rerenderSharedTables=false;
function resetSharedTablesView(){
  lastRemoteTablesSnapshot='';latestTableRequest=0;latestTableApplied=0;rerenderSharedTables=true;
  s.syncStatus='pending';s.syncError='';s.lastSyncAt=null;s.remoteOpenCount=null;s.remoteTableCount=null;
  s.cashSession=null;s.cashSummary=null;s.cashOrders=[];s.cashSyncStatus='pending';s.cashSyncError='';s.cashPanel='home';s.pay=null;
  for(const t of data.tables){t.open=false;t.items=[];t.adjust=0;t.remoteCuentaId=null;t.requestsBill=false;}
}
function staffSyncBadge(){
  if(!s.authVerified||!['mesera','mesas','caja','admin'].includes(s.view))return '';
  const text=s.syncStatus==='ok'?'Supabase · '+s.remoteOpenCount+' cuentas abiertas de '+s.remoteTableCount+' mesas · '+new Date(s.lastSyncAt).toLocaleTimeString('es-MX'):
    s.syncStatus==='error'?'Sin sincronización: '+s.syncError:'Consultando mesas de Supabase…';
  const color=s.syncStatus==='error'?'#9a2633':'#637266';
  return `<div id="bd-sync-state" aria-live="polite" style="display:flex;justify-content:flex-end;align-items:center;gap:8px;flex-wrap:wrap;max-width:1400px;margin:3px auto 0;padding:0 20px;font-size:11px;color:${color}"><span>${esc(text)}</span><button type="button" class="link" style="font-size:11px;padding:4px" onclick="syncNow()">↻ Actualizar mesas</button></div>`;
}
function updateSyncBadge(){const el=document.getElementById('bd-sync-state');if(el)el.outerHTML=staffSyncBadge();}
function handleSyncError(e){
  const message=String(e?.message||e||'No se pudo consultar el servidor');
  if(!s.authVerified)return;
  s.syncStatus='error';s.syncError=message;
  updateSyncBadge();
  console.warn('Error sincronizando mesas de Supabase:',message);
}
let bdRefreshInFlight=null;
async function syncNow(){
  if(!window.BD||!s.authVerified)return;
  if(s.syncStatus!=='ok'){s.syncStatus='pending';updateSyncBadge();}
  try{await refreshSharedTables(true);}catch(e){handleSyncError(e)}
  if(s.view==='caja'||s.staffRole==='Administrador')await loadCashData(s.view==='caja');
}
function refreshSharedTables(forceRender=true,forceFresh=false){
  if(!window.BD||!s.authVerified)return Promise.resolve([]);
  // Solo una consulta activa: respuestas antiguas no sobrescriben las nuevas.
  if(bdRefreshInFlight){
    // Después de abrir/cobrar/agregar, esperar la lectura previa y consultar DE NUEVO.
    return forceFresh?bdRefreshInFlight.catch(()=>{}).then(()=>refreshSharedTables(forceRender,true)):bdRefreshInFlight;
  }
  bdRefreshInFlight=(async()=>{
    const requestId=++latestTableRequest;
    const rows=await BD.getTables();
    if(!Array.isArray(rows))throw Error('Supabase devolvió mesas en un formato inesperado');
    if(requestId<latestTableApplied)return rows;
    latestTableApplied=requestId;
    const snapshot=JSON.stringify(rows);
    if(snapshot!==lastRemoteTablesSnapshot)rerenderSharedTables=true;
    lastRemoteTablesSnapshot=snapshot;
    s.syncStatus='ok';s.syncError='';s.lastSyncAt=Date.now();
    s.remoteOpenCount=rows.filter(r=>r.abierta===true||r.abierta==='true').length;
    s.remoteTableCount=rows.length;
    for(const r of rows){
      const n=Number(r.numero);
      if(!Number.isInteger(n)||n<1)continue;
      let t=table(n);
      if(!t){t={id:n,number:n,name:'',location:'',open:false,items:[],adjust:0};data.tables.push(t);}
      t.name=r.nombre||'';
      t.open=r.abierta===true||r.abierta==='true';
      t.remoteCuentaId=r.cuenta_id||null;
      t.requestsBill=Boolean(r.solicita_cuenta);
      t.items=(Array.isArray(r.items)?r.items:[]).map(x=>({...x,qty:Number(x.qty),price:Number(x.price),gift:false,origin:'Pedido en Supabase'}));
      t.adjust=0;
    }
    const ids=new Set(rows.map(x=>Number(x.numero)));
    data.tables=data.tables.filter(t=>ids.has(Number(t.number)));
    if(!table(s.selected))s.selected=data.tables[0]?.number||1;
    if(forceRender&&['mesera','mesas','caja','admin'].includes(s.view)){
      const focused=document.activeElement;
      // No borrar texto de observaciones mientras alguien está escribiendo.
      if(!focused||!['INPUT','TEXTAREA','SELECT'].includes(focused.tagName)){
        if(rerenderSharedTables){rerenderSharedTables=false;render();}
        else updateSyncBadge();
      }else updateSyncBadge();
    }
    return rows;
  })().finally(()=>{bdRefreshInFlight=null;});
  return bdRefreshInFlight;
}
// Al salir de un campo, aplicar cambios que llegaron mientras se escribía.
document.addEventListener('focusout',()=>{
  if(!rerenderSharedTables||!s.authVerified||!['mesera','caja','admin'].includes(s.view))return;
  setTimeout(()=>{
    const active=document.activeElement;
    if(!active||!['INPUT','TEXTAREA','SELECT'].includes(active.tagName)){
      if(rerenderSharedTables){rerenderSharedTables=false;render();}
    }
  },0);
});
// Comprueba la cuenta compartida también al entrar a una pantalla y al volver a la pestaña.
setInterval(()=>{
  if(s.authVerified&&['mesera','mesas','caja','admin'].includes(s.view))void syncNow();
  if(s.authVerified&&s.view==='inventario'&&!s.inventoryLoading)void loadInventory();
},4000);
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&s.authVerified)void syncNow();
});
window.addEventListener('focus',()=>{
  if(s.authVerified)void syncNow();
});
window.addEventListener('afterprint',()=>{if(s.cashPrintData){s.cashPrintData=null;render();}});
function render(){const secondary=document.querySelector('.cash-secondary');if(secondary)s.cashSecondaryOpen=secondary.open;bdRecordNavigation();document.title='Doña Estela · '+s.view;let view={menu,checkout,sent,login:loginView,invitePassword:invitePasswordView,mesera,mesas,caja,admin,catalogos:catalogosView,inventario:inventoryView,reportes:reportsView,qr:qrView}[s.view]||menu;$('#app').innerHTML=renderHeader()+navBackBar()+`<main>${staffSyncBadge()}${s.notice?`<div class="notice">${esc(s.notice)} <button class="link" onclick="s.notice='';render()">×</button></div>`:''}${view()}</main>`+cashPrintArea();if(s.view==='admin'&&s.adminTab==='productos')fillProduct();if(s.view==='caja'&&s.cashPanel==='home'&&!s.pay)filterCashCards();if(s.view==='caja'&&s.pay)setTimeout(()=>$('#payment')?.scrollIntoView({block:'nearest'}),0)}
if(window.BD){BD.identity().then(user=>user?BD.roleFor(user):null).then(role=>{
  if(!role)return;
  s.staffRole=role.role;s.staffUser='Sesión Supabase';s.authVerified=true;s.authPerms=role.permissions;
  s.demoPreview=false;
  resetSharedTablesView();
  if(s.view==='login')s.view=role.role==='Administrador'?'admin':role.role==='Cajera'?'caja':'mesera';
  render();
  void syncNow();
  if(s.view==='admin')void loadAdminData();
}).catch(()=>{BD.signOut().catch(()=>{});});}
try{const params=new URLSearchParams(location.search);if(params.has('mesa')){let n=Number(params.get('mesa'));if(table(n)){s.table=n;s.service='mesa'}}render()}catch(err){console.error('Error al iniciar Doña Estela:',err);document.getElementById('app').innerHTML='<main style="padding:24px;font-family:Arial;color:#274735"><h2>Doña Estela</h2><p>No se pudo iniciar la demostración. Recarga la página o abre el archivo desde un servidor local.</p><pre style="white-space:pre-wrap"></pre></main>';document.querySelector('#app pre').textContent=String(err)}
