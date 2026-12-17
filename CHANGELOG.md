# Historial de cambios · Kuantis PyM (demo)

## 2026-12-17 · Flujo de venta con tirilla POS (rama `feat/flujo-venta-tirilla-pos`)

### Agregado
- Paso **Cliente** en la venta: consumidor final o cliente identificado, con DV del NIT y opción de factura electrónica.
- Pantalla **Venta registrada** con tirilla POS de 80 mm: **imprimir**, **descargar PDF** y **enviar por WhatsApp**.
- **IVA por producto** (0, 5 o 19 %, incluido en el precio), discriminado en la confirmación y en la tirilla.
- Numeración por **resolución DIAN** (tiquete POS y factura electrónica), CUDE/CUFE y QR **simulados**, con marca "DEMO · sin validez fiscal".
- Sección **Facturación electrónica** en Configuración: emisor, resoluciones, uso del rango y requisitos para activarla.
- Firma **"Creado por kuantisdev"** con el logo oficial y enlace a kuantisdev.com (login, pie de cada pantalla, menú, tirilla y PDF).
- Librerías incluidas en el proyecto: jsPDF 4.2.1 y qrcode-generator 2.0.4 (MIT).
- Documentación en `docs/ventas-pos/`.

### Cambiado
- Las ventas del turno en **Caja** se pueden abrir para reimprimir o reenviar su tirilla.
- Cobrar una cita abre su tirilla.
- Datos de ejemplo con emisor, clientes frecuentes y documentos numerados (`DBV` 3: se reinician los datos guardados de la demo).
- Caché sin conexión `kpym-v2`.

### Corregido
- En el celular, el aviso flotante ya no tapa el carrito ni los botones del modal.
- Las ventas con la misma hora se ordenan por consecutivo.
