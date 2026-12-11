"use client";
import { useCallback, useEffect, useState } from "react";
import { Activity, Boxes, LogOut, PackagePlus, RefreshCw, ShieldCheck, ShoppingCart } from "lucide-react";
import { CATEGORIES } from "@/lib/catalog-shared";
import { formatCop } from "@/lib/format";

type AdminProduct = { id:string; title:string; sku:string; slug:string; category:string; price_cop:number; stock:number; is_active:boolean; featured:boolean };
type AdminOrder = { id:string; external_reference:string; status:string; buyer_name:string; buyer_email:string; buyer_phone:string; shipping_method:string; shipping_address:{city?:string;address?:string;pickup_location?:string}; items:Array<{sku:string;title:string;quantity:number;unit_price_cop:number}>; shipping_cop:number; total_cop:number; created_at:string; payment_status_detail?:string };
type AdminTradeIn = { id:string; customer_name:string; email:string; phone:string; city:string; device_brand:string; device_model:string; device_storage?:string; device_condition:string; notes?:string; status:string; created_at:string };

export default function AdminPanel() {
  const [authenticated,setAuthenticated]=useState(false);
  const [checking,setChecking]=useState(true);
  const [token,setToken]=useState("");
  const [error,setError]=useState("");
  const [products,setProducts]=useState<AdminProduct[]>([]);
  const [orders,setOrders]=useState<AdminOrder[]>([]);
  const [tradeIns,setTradeIns]=useState<AdminTradeIn[]>([]);
  const [loading,setLoading]=useState(false);
  const [form,setForm]=useState({title:"",sku:"",category:"smartphones",brand:"",price_cop:"",compare_at_price_cop:"",stock:"0",image_url:"",gallery_urls_text:"",short_description:"",description:"",specs_text:"",featured:false});
  const [notice,setNotice]=useState("");
  const [drafts,setDrafts]=useState<Record<string,{price_cop:string;stock:string}>>({});

  const refresh=useCallback(async()=>{
    setLoading(true);setError("");
    try{
      const [productResponse,orderResponse,tradeInResponse]=await Promise.all([fetch("/api/admin/products"),fetch("/api/admin/orders"),fetch("/api/admin/trade-in")]);
      const productData=await productResponse.json();const orderData=await orderResponse.json();const tradeInData=await tradeInResponse.json();
      if(!productResponse.ok)throw new Error(productData.error||"No se pudo cargar el catálogo.");
      if(!orderResponse.ok)throw new Error(orderData.error||"No se pudieron cargar los pedidos.");
      if(!tradeInResponse.ok)throw new Error(tradeInData.error||"No se pudieron cargar las solicitudes de retoma.");
      setProducts(productData.products||[]);setOrders(orderData.orders||[]);setTradeIns(tradeInData.requests||[]);
    }catch(reason){setError(reason instanceof Error?reason.message:"Error cargando el panel.");}
    finally{setLoading(false);}
  },[]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/session")
      .then((response) => response.json())
      .then((data) => {
        if (!active) return;
        const loggedIn = Boolean(data.authenticated);
        setAuthenticated(loggedIn);
        if (loggedIn) void refresh();
      })
      .catch(() => {
        if (active) setAuthenticated(false);
      })
      .finally(() => {
        if (active) setChecking(false);
      });
    return () => { active = false; };
  }, [refresh]);

  async function login(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();setError("");
    const response=await fetch("/api/admin/session",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token})});
    const data=await response.json();
    if(!response.ok){setError(data.error||"No se pudo iniciar sesión.");return;}
    setToken("");setAuthenticated(true);await refresh();
  }
  async function logout(){await fetch("/api/admin/session",{method:"DELETE"});setAuthenticated(false);setProducts([]);setOrders([]);setTradeIns([]);}
  async function createProduct(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();setError("");setNotice("");
    const slug=form.title.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
    const gallery_urls=form.gallery_urls_text.split(/\r?\n/).map((url)=>url.trim()).filter(Boolean);
    const specs=form.specs_text.split(/\r?\n/).map((row)=>{const [label,...rest]=row.split(":");return {label:label.trim(),value:rest.join(":").trim()};}).filter((spec)=>spec.label&&spec.value);
    const response=await fetch("/api/admin/products",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...form,slug,price_cop:Number(form.price_cop),compare_at_price_cop:form.compare_at_price_cop?Number(form.compare_at_price_cop):null,stock:Number(form.stock),gallery_urls,specs})});
    const data=await response.json();
    if(!response.ok){setError(data.error||"No se pudo crear el producto.");return;}
    setForm({title:"",sku:"",category:"smartphones",brand:"",price_cop:"",compare_at_price_cop:"",stock:"0",image_url:"",gallery_urls_text:"",short_description:"",description:"",specs_text:"",featured:false});
    setNotice("Producto creado.");await refresh();
  }
  async function updateProduct(product:AdminProduct,patch:Record<string,unknown>):Promise<boolean>{
    const response=await fetch(`/api/admin/products/${product.id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(patch)});
    const data=await response.json();
    if(!response.ok){setError(data.error||"No se pudo actualizar.");return false;}
    await refresh();
    return true;
  }

  async function updateTradeInStatus(requestId:string,status:string){
    const response=await fetch("/api/admin/trade-in",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:requestId,status})});
    const data=await response.json();
    if(!response.ok){setError(data.error||"No se pudo actualizar la solicitud.");return;}
    setNotice("Estado de retoma actualizado.");
    await refresh();
  }

  function productDraft(product:AdminProduct) {
    return drafts[product.id] ?? {price_cop:String(product.price_cop),stock:String(product.stock)};
  }

  function changeDraft(product:AdminProduct,field:"price_cop"|"stock",value:string) {
    setDrafts((current)=>({
      ...current,
      [product.id]:{...productDraft(product),[field]:value},
    }));
  }

  async function saveProduct(product:AdminProduct) {
    const draft=productDraft(product);
    const price=Number(draft.price_cop);
    const stock=Number(draft.stock);
    if(!Number.isSafeInteger(price)||price<=0||!Number.isSafeInteger(stock)||stock<0){
      setError("El precio debe ser positivo y las unidades no pueden ser negativas.");
      return;
    }
    const saved=await updateProduct(product,{price_cop:price,stock});
    if(saved){
      setNotice(`${product.title} actualizado.`);
      setDrafts((current)=>{const next={...current};delete next[product.id];return next;});
    }
  }

  if(checking)return <div className="admin-login"><p>Comprobando sesión segura…</p></div>;
  if(!authenticated)return <div className="admin-login"><div className="admin-login-icon"><ShieldCheck size={26}/></div><h2>Acceso administrativo</h2><p>Introduce la clave privada configurada en el servidor. Nunca la compartas ni la publiques.</p><form onSubmit={login}><label>Clave de administración<input type="password" value={token} onChange={(event)=>setToken(event.target.value)} autoComplete="current-password" required /></label><button className="button button-primary">Entrar al panel</button></form>{error&&<p className="form-error" role="alert">{error}</p>}<small>Necesita RAYO_ADMIN_TOKEN (mínimo 32 caracteres) en variables de entorno.</small></div>;

  const paid=orders.filter((order)=>order.status==="paid").length;
  const revenue=orders.filter((order)=>order.status==="paid").reduce((sum,order)=>sum+Number(order.total_cop||0),0);
  return <div className="admin-dashboard">
    <div className="admin-toolbar"><div><span className="section-kicker">PANEL / RESUMEN</span><h2>Hola, administrador.</h2><p>Gestiona tu operación desde un solo lugar.</p></div><div><button className="admin-refresh" onClick={()=>void refresh()} disabled={loading}><RefreshCw size={15}/> Actualizar</button><button className="admin-logout" onClick={logout}><LogOut size={15}/> Salir</button></div></div>
    {error&&<p className="form-error" role="alert">{error}</p>}{notice&&<p className="admin-success">{notice}</p>}
    <div className="admin-stats"><div><Boxes size={19}/><span>Productos</span><strong>{products.length}</strong></div><div><ShoppingCart size={19}/><span>Pedidos</span><strong>{orders.length}</strong></div><div><ShieldCheck size={19}/><span>Pagados</span><strong>{paid}</strong></div><div><Activity size={19}/><span>Ventas confirmadas</span><strong>{formatCop(revenue)}</strong></div></div>
    <div className="admin-content-grid">
      <section className="admin-card"><div className="admin-card-heading"><div><span className="section-kicker">CATÁLOGO</span><h3>Agregar producto</h3></div><PackagePlus size={20}/></div>
        <form className="admin-product-form" onSubmit={createProduct}>
          <label>Nombre<input required value={form.title} onChange={(event)=>setForm({...form,title:event.target.value})}/></label>
          <div className="form-two"><label>SKU<input required value={form.sku} onChange={(event)=>setForm({...form,sku:event.target.value})}/></label><label>Marca<input required value={form.brand} onChange={(event)=>setForm({...form,brand:event.target.value})}/></label></div>
          <div className="form-two"><label>Categoría<select value={form.category} onChange={(event)=>setForm({...form,category:event.target.value})}>{CATEGORIES.map((category)=><option key={category.slug} value={category.slug}>{category.name}</option>)}</select></label><label>Precio COP<input type="number" min="1" step="1" required value={form.price_cop} onChange={(event)=>setForm({...form,price_cop:event.target.value})}/></label></div>
          <div className="form-two"><label>Precio anterior COP (opcional)<input type="number" min="1" step="1" value={form.compare_at_price_cop} onChange={(event)=>setForm({...form,compare_at_price_cop:event.target.value})}/></label><label>Inventario<input type="number" min="0" step="1" required value={form.stock} onChange={(event)=>setForm({...form,stock:event.target.value})}/></label></div>
          <label>Imagen principal HTTPS<input type="url" required placeholder="https://" value={form.image_url} onChange={(event)=>setForm({...form,image_url:event.target.value})}/></label>
          <label>Galería HTTPS (una URL por línea, máximo 6)<textarea rows={3} value={form.gallery_urls_text} onChange={(event)=>setForm({...form,gallery_urls_text:event.target.value})} placeholder="https://..."/></label>
          <label>Especificaciones (una por línea: Etiqueta: Valor)<textarea rows={4} value={form.specs_text} onChange={(event)=>setForm({...form,specs_text:event.target.value})} placeholder={"Pantalla: 6,7 pulgadas\nAlmacenamiento: 256 GB"}/></label>
          <label>Descripción corta<input required maxLength={220} value={form.short_description} onChange={(event)=>setForm({...form,short_description:event.target.value})}/></label>
          <label>Descripción<textarea rows={3} value={form.description} onChange={(event)=>setForm({...form,description:event.target.value})}/></label>
          <label className="admin-featured-check"><input type="checkbox" checked={form.featured} onChange={(event)=>setForm({...form,featured:event.target.checked})}/> Mostrar en la portada como producto destacado.</label>
          <button className="button button-primary">Guardar producto</button>
        </form>
      </section>
      <section className="admin-card"><div className="admin-card-heading"><div><span className="section-kicker">PEDIDOS</span><h3>Actividad reciente</h3></div><ShoppingCart size={20}/></div>
        <div className="admin-orders">{orders.length?orders.slice(0,12).map((order)=><div className="admin-order-row admin-order-detail-row" key={order.id}><div><strong>{order.external_reference}</strong><span>{order.buyer_name} · {order.buyer_email} · {order.buyer_phone}</span><small>{order.shipping_method==="delivery" ? `${order.shipping_address?.address ?? ""}, ${order.shipping_address?.city ?? ""}` : `Recogida: ${order.shipping_address?.pickup_location ?? "dirección no disponible"}`}</small><small>{(order.items ?? []).map((item)=>`${item.title} × ${item.quantity}`).join(" · ")}</small><small>{new Date(order.created_at).toLocaleString("es-CO")}</small></div><div><strong>{formatCop(Number(order.total_cop))}</strong><span className={order.status==="paid"?"status-paid":"status-pending"}>{order.status}</span><small>Envío: {formatCop(Number(order.shipping_cop || 0))}</small></div></div>):<p className="admin-empty">Todavía no hay pedidos registrados.</p>}</div>
      </section>
    </div>
    <section className="admin-card admin-trade-in-card"><div className="admin-card-heading"><div><span className="section-kicker">PROGRAMA DE RETOMA</span><h3>Solicitudes de evaluación</h3></div><span>{tradeIns.length} solicitudes</span></div>
      {tradeIns.length?<div className="admin-trade-in-list">{tradeIns.map((request)=><article className="admin-trade-in-row" key={request.id}><div><strong>{request.customer_name} · {request.device_brand} {request.device_model}</strong><span>{request.email} · {request.phone} · {request.city}</span><small>{request.device_storage || "Capacidad no indicada"} · Estado del equipo: {request.device_condition}</small>{request.notes&&<p>{request.notes}</p>}<small>{new Date(request.created_at).toLocaleString("es-CO")}</small></div><label>Estado<select value={request.status} onChange={(event)=>void updateTradeInStatus(request.id,event.target.value)}><option value="received">Recibida</option><option value="reviewing">En revisión</option><option value="quoted">Valoración enviada</option><option value="closed">Cerrada</option></select></label></article>)}</div>:<p className="admin-empty">Todavía no hay solicitudes de retoma.</p>}
    </section>
    <section className="admin-card admin-products-card"><div className="admin-card-heading"><div><span className="section-kicker">INVENTARIO Y PUBLICACIÓN</span><h3>Productos</h3></div><span>{products.length} registros</span></div>
      {products.length?<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Producto</th><th>SKU</th><th>Precio COP</th><th>Unidades</th><th>Destacado</th><th>Estado</th><th>Acción</th></tr></thead><tbody>{products.map((product)=>{const draft=productDraft(product);return <tr key={product.id}><td>{product.title}</td><td>{product.sku}</td><td><input className="admin-inline-input" aria-label={`Precio de ${product.title}`} type="number" min="1" step="1" value={draft.price_cop} onChange={(event)=>changeDraft(product,"price_cop",event.target.value)}/></td><td><input className="admin-inline-input" aria-label={`Inventario de ${product.title}`} type="number" min="0" step="1" value={draft.stock} onChange={(event)=>changeDraft(product,"stock",event.target.value)}/></td><td>{product.featured?"Sí":"No"}</td><td>{product.is_active?"Activo":"Oculto"}</td><td><div className="admin-row-actions"><button className="admin-small-action" onClick={()=>void saveProduct(product)}>Guardar</button><button className="admin-small-action" onClick={()=>void updateProduct(product,{featured:!product.featured})}>{product.featured?"Quitar destacado":"Destacar"}</button><button className="admin-small-action" onClick={()=>void updateProduct(product,{is_active:!product.is_active})}>{product.is_active?"Ocultar":"Publicar"}</button></div></td></tr>;})}</tbody></table></div>:<p className="admin-empty">Conecta Supabase y agrega productos para comenzar.</p>}
    </section>
    <p className="admin-footnote">Este panel usa la clave privada del servidor y APIs protegidas. Para activar operaciones necesita las tablas del esquema Supabase. Las ventas solo se consideran confirmadas después de verificar Mercado Pago.</p>
  </div>;
}
