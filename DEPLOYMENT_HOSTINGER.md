# Despliegue de Rayo Store en Hostinger

Esta guía usa el flujo de Node.js Web App de Hostinger con despliegue desde GitHub. Hostinger admite Next.js en planes web/cloud y permite importar repositorios GitHub con redeploy automático al recibir nuevos commits. Node.js 22 es compatible.

## 1. Preparar el proyecto

- Repositorio: https://github.com/CodigoRay/rayo-store
- Rama: main
- Framework: Next.js
- Node.js: 22.x
- Build command: npm install && npm run build
- Start command: npm run start
- Root directory: raíz del repositorio

No configures una salida estática: esta aplicación usa rutas de servidor, API routes y webhooks.

## 2. Crear la aplicación

1. Entra a hPanel de Hostinger.
2. Abre Websites → Add website / Create site → Node.js Web App (el texto puede variar).
3. Elige el dominio que vas a conectar.
4. Selecciona Import Git repository y autoriza GitHub.
5. Selecciona CodigoRay/rayo-store y la rama main.
6. Selecciona Next.js y Node.js 22.x.
7. Configura los comandos de instalación, build y start indicados arriba.
8. Agrega las variables de entorno de la sección siguiente antes de publicar.
9. Completa el despliegue y revisa los logs de compilación y runtime.

## 3. Variables de entorno

Configura en Hostinger → aplicación → Environment variables:

- RAYO_SITE_URL: URL HTTPS definitiva del dominio.
- SUPABASE_URL: URL del proyecto Supabase.
- SUPABASE_SERVICE_ROLE_KEY: llave service role, solo servidor.
- MERCADOPAGO_ACCESS_TOKEN: comienza con credenciales de prueba.
- MERCADOPAGO_WEBHOOK_SECRET: firma secreta de Webhooks.
- RAYO_ADMIN_TOKEN: valor aleatorio de al menos 32 caracteres.
- RAYO_CRON_SECRET: secreto distinto de al menos 32 caracteres para reconciliación automática de pedidos.
- RAYO_FLAT_SHIPPING_COP: tarifa de envío confirmada en COP.
- RAYO_PICKUP_ENABLED: false salvo que exista un punto real de recogida.
- RAYO_PICKUP_ADDRESS: dirección física verificada; la recogida no aparecerá si está vacía.

No subas .env.local ni credenciales al repositorio.

## 4. Configurar Supabase

1. Crea el proyecto en Supabase.
2. Abre SQL Editor.
3. Ejecuta todo el contenido de supabase/schema.sql.
4. Copia Project URL y service role key a las variables de Hostinger.
5. Reinicia o vuelve a desplegar la aplicación para aplicar variables.
6. Entra en https://TU-DOMINIO/admin, inicia sesión con RAYO_ADMIN_TOKEN y registra productos reales con SKU, precio, inventario e imagen HTTPS.

El esquema habilita RLS y no da acceso público anónimo a órdenes, datos personales ni suscriptores. Los endpoints de servidor usan service-role. Nunca uses esa llave en el cliente.

## 5. Mercado Pago: prueba antes de producción

1. Crea una aplicación en Tus integraciones de Mercado Pago.
2. Usa el entorno de prueba y copia el Access Token de prueba.
3. Configura MERCADOPAGO_ACCESS_TOKEN en Hostinger.
4. En Webhooks, selecciona el evento Order (Mercado Pago) y apunta a https://TU-DOMINIO/api/mercadopago/webhook.
5. Copia la firma secreta a MERCADOPAGO_WEBHOOK_SECRET.
6. Haz una orden de prueba y comprueba que el webhook actualiza el pedido a paid solo después de consultar y verificar el estado real de la orden.
7. Cuando la prueba esté validada, realiza el proceso de activación de credenciales productivas de Mercado Pago y reemplaza el token de prueba por el token de producción.

La aplicación usa Orders API y requiere X-Idempotency-Key. Cada orden tiene vigencia de 30 minutos. La redirección del comprador no confirma el pago; la confirmación se realiza a través del webhook firmado y de una consulta de servidor a Mercado Pago.

### Reconciliación automática de pedidos

En Hostinger → Advanced → Cron Jobs (la ubicación puede variar), crea una tarea cada 10 minutos. Usa este comando y reemplaza dominio y secreto:

\`\`\`bash
curl -fsS -H "Authorization: Bearer TU_RAYO_CRON_SECRET" "https://TU-DOMINIO/api/cron/reconcile-orders"
\`\`\`

Esta ruta consulta en Mercado Pago pedidos antiguos que aún reservan inventario y corrige estados cuando se perdió una notificación. El endpoint no se debe llamar sin el secreto.

## 6. Envíos y recogida

RAYO_FLAT_SHIPPING_COP permite una tarifa plana configurada manualmente. No es una integración con transportista ni genera guías. Si necesitas tarifas en tiempo real, tracking o etiquetas, integra el operador logístico y cambia el endpoint de checkout antes de anunciar ese servicio.

La recogida se mantiene desactivada por defecto. Para activarla, define RAYO_PICKUP_ENABLED=true y RAYO_PICKUP_ADDRESS con una dirección física real de al menos 8 caracteres, después de confirmar horario, personal y procedimiento de entrega.

## 7. Checklist previo a abrir ventas

- [ ] Dominio propio conectado y HTTPS activo.
- [ ] Base Supabase creada con RLS.
- [ ] Token admin aleatorio configurado.
- [ ] Productos reales, fotografías autorizadas y precios revisados.
- [ ] Inventario verificado.
- [ ] Costos y cobertura de envío confirmados.
- [ ] Mercado Pago probado en sandbox.
- [ ] Webhook HTTPS y firma verificados.
- [ ] Textos legales completados y revisados.
- [ ] Correo y soporte reales configurados.
- [ ] Prueba de compra completa y conciliación del pedido.
- [ ] Credenciales de producción guardadas exclusivamente en Hostinger.

## 8. Actualizaciones

Cada push a main puede activar el despliegue automático de Hostinger si la integración Git permanece habilitada. Antes de realizar cambios comerciales grandes, conserva el commit anterior para poder volver a desplegarlo desde el historial de Deployments.
