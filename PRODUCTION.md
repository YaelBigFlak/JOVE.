# JOVE: preparación para operar

## Ya conectado

- Lovable Cloud: catálogo de 30 productos en MXN, configuración de envío, cupones, pedidos, roles y reseñas verificadas.
- Bolsa y favoritos persistentes en el navegador. El servidor calcula importes y valida stock al crear pedidos.
- Administración con correo y contraseña; permisos en una tabla independiente y políticas de acceso en todas las tablas.
- Bucket privado `product-images` para fotografías subidas por administradores. Las fotos del catálogo se sirven mediante enlaces firmados de una hora.
- WhatsApp: +52 56 1847 2027.

## Antes de vender

1. Crear la cuenta administradora en **Más → Usuarios → Añadir usuario** y autorizar su rol de administrador. Una cuenta registrada no recibe privilegios automáticamente. No hay contraseñas de ejemplo.
2. Reemplazar las fotografías ilustrativas generadas por imágenes reales de cada producto, revisar inventario, descripciones, fórmula INCI, beneficios y presentaciones. Los envases actuales son representaciones de la colección; no acreditan ensayos, certificaciones ni protección solar real.
3. Confirmar la tarifa inicial propuesta de envío ($99 MXN), cobertura, plazos, política de devolución y datos legales de privacidad y términos. Envío gratis desde $500 MXN después de descuentos.
4. Configurar banco, titular y CLABE en Administración → Configuración. Solo después de verificar la operación, activar pedidos por transferencia. Cada pedido queda pendiente; el administrador verifica el pago antes de cambiarlo a pagado. Nunca se interpreta una referencia como comprobación automática.
5. Las compras con tarjeta, OXXO, PayPal, Mercado Pago, Kueski Pay, Aplazo y Bitcoin **no están conectadas**. La pantalla de pedido presenta los métodos solicitados como pendientes, sin permitir seleccionarlos ni simular cargos. Los meses sin intereses dependerán de la elegibilidad de cada tarjeta de crédito y del proveedor conectado. La vinculación de Mercado Pago y la configuración con una cuenta propia de Stripe fueron canceladas por el usuario; el Stripe integrado requiere un plan de pago del workspace. Shopify fue omitido por el usuario; cualquier conexión externa espera su aprobación.
6. Para tarjetas, conectar una pasarela segura aprobada. PayPal y Mercado Pago necesitan cuentas comerciales y credenciales privadas. Los secretos se agregan en **Configuración del proyecto → Secretos**, nunca al código. Deben implementarse callbacks firmados, conciliación de importes e idempotencia antes de anunciar cada método.
7. Los correos de pedidos no se envían aún. Configurar el remitente y dominio verificado desde **Más → Correos** e implementar el envío transaccional antes de prometer confirmaciones por correo.

## Variables y estructura

Cloud gestiona `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` y la credencial privilegiada de servidor; no copiarlas manualmente ni exponer las privadas. No existe necesidad de obtener claves administrativas desde un panel externo.

Tablas: `products`, `store_settings`, `coupons`, `orders`, `reviews`, `user_roles`. Esquema y catálogo inicial se guardan en la migración del proyecto. Funciones públicas limitadas: consulta de cupón, creación de pedido por transferencia y seguimiento mediante folio aleatorio más correo. El seguimiento nunca devuelve direcciones ni datos personales. No se crean reseñas de ejemplo.

## Límites actuales

- Inventario inicial y fotos son material de preparación del catálogo; requieren validación comercial.
- Confirmación de pago manual únicamente, sin integraciones externas.
- Los pedidos pendientes reservan/descuentan stock. La cancelación devuelve las unidades y no puede reabrirse.
- Hasta 200 productos, 200 pedidos recientes y 100 cupones por vista administrativa; agregar paginación antes de superar estos límites.
