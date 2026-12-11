# Rayo Store

Ecommerce de tecnología con identidad propia: negro grafito, blanco y verde lima.

## Stack

- Next.js 16.5.1 (App Router, TypeScript)
- React 19
- CSS responsive y Lucide
- Supabase (Postgres, API REST server-side)
- Mercado Pago Checkout Pro mediante Orders API

## Estado de las fases

1. **Identidad y Home:** sistema visual, home responsive y navegación.
2. **Catálogo:** categorías, búsqueda, filtros, ordenamiento y tarjetas.
3. **Productos:** fichas por slug, galería, especificaciones y productos relacionados.
4. **Compras:** bolsa persistente, validación de servidor, órdenes Mercado Pago y webhook firmado.
5. **Administración:** sesión HTTP-only, alta/edición de productos destacados, detalle de pedidos para despacho y seguimiento de solicitudes de retoma.
6. **Lanzamiento:** esquema Supabase con RLS, metadatos, sitemap/robots, cabeceras de seguridad, CI y guía Hostinger.

## Desarrollo local

Usa Node.js 22 o 24.

```powershell
npm install
npm run dev
```

Abre http://localhost:3000.

## Calidad

```powershell
npm run typecheck
npm run lint
npm run build
```

## Configuración comercial

1. Crea un proyecto Supabase y ejecuta supabase/schema.sql.
2. Copia las variables de .env.example a un archivo local .env.local.
3. Define SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RAYO_ADMIN_TOKEN y RAYO_SITE_URL.
4. En Mercado Pago crea una aplicación de prueba, define MERCADOPAGO_ACCESS_TOKEN y configura el evento **Order (Mercado Pago)** en https://TU-DOMINIO/api/mercadopago/webhook.
5. Copia la firma secreta del webhook a MERCADOPAGO_WEBHOOK_SECRET.
6. Define RAYO_FLAT_SHIPPING_COP solo después de confirmar la tarifa logística. La recogida permanece desactivada salvo que establezcas RAYO_PICKUP_ENABLED=true.
7. Define RAYO_CRON_SECRET con un secreto independiente de 32 o más caracteres y configura el cron de Hostinger cada 10 minutos hacia /api/cron/reconcile-orders usando Authorization: Bearer.
8. Entra en /admin y registra productos reales verificados.
9. Revisa /api/health: solo devuelve estado HTTP 200 cuando Supabase responde.

## Importante

El catálogo incluido por defecto contiene productos conceptuales, con imágenes y precios ilustrativos únicamente en desarrollo. En producción, si Supabase no está configurado, el catálogo queda vacío y no se publican muestras como productos reales. Las páginas de inventario consultan los datos en tiempo de petición para evitar dejar contenido de muestra prerenderizado. El checkout bloquea esos productos de muestra y no puede crear pagos mientras falten base de datos, credenciales de Mercado Pago, URL HTTPS y tarifa de envío. Los textos legales son borradores que requieren revisión y completar los datos reales del comercio. La tarifa plana de envío no sustituye una integración con transportista; no hay tracking, generación de guías ni financiación externa automática. El programa de retoma recoge solicitudes para revisión manual.

Nunca publiques claves de Supabase, Mercado Pago ni el token de administración en GitHub o variables NEXT_PUBLIC_*.

Consulta DEPLOYMENT_HOSTINGER.md para desplegar desde GitHub.
