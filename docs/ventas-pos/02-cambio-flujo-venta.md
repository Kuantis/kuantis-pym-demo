# Cambio: flujo de venta con tirilla POS, PDF por WhatsApp y campos de facturación electrónica

| | |
|---|---|
| **Rama** | `feat/flujo-venta-tirilla-pos` |
| **Fecha** | 17 de diciembre de 2026 |
| **Tipo** | Funcionalidad nueva y corrección de UX |

## 1. Objetivo
Dejar la demo lista para presentarla a clientes, con un flujo de venta completo y verificable:
1. tirilla POS con todos los datos de la compra, que se pueda imprimir;
2. la misma tirilla en PDF, enviable por WhatsApp;
3. los campos y criterios de facturación electrónica visibles desde ya, aunque la integración con la DIAN esté pendiente;
4. la firma "Creado por kuantisdev", con el logo de Kuantis y un enlace a kuantisdev.com.

## 2. Análisis realizado
- Revisión del código (`app.js`, `styles.css`, `sw.js`) y recorrido automatizado de la demo en celular y escritorio. Los hallazgos están en `01-informe-ux-ui.md`.
- Restricciones técnicas:
  - **Sin servidor:** los datos viven en el navegador (localStorage), así que todo debe resolverse en el cliente.
  - **WhatsApp:** no acepta adjuntos por enlace, por eso se usa el menú Compartir en el celular y la descarga + chat en el computador.
  - **Sin conexión:** las librerías se incluyen dentro del proyecto, no desde una CDN, para que la app instalada siga funcionando sin internet.

## 3. Plan de implementación (ejecutado)
1. Nuevo módulo `pos.js` con impuestos, numeración, tirilla, impresión, PDF y WhatsApp.
2. Datos de ejemplo con IVA, emisor, clientes frecuentes y documentos numerados.
3. Asistente de venta de 4 pasos (nuevo paso **Cliente**) y pantalla **Venta registrada**.
4. Sección **Facturación electrónica** en Configuración, con validaciones.
5. Firma de Kuantis en el login, al pie de cada pantalla, en el menú y en la tirilla.
6. Versión de la caché sin conexión y de los datos de ejemplo, pruebas automatizadas y documentación.

## 4. Archivos afectados

| Archivo | Cambio |
|---|---|
| `pos.js` | **Nuevo.** IVA (`taxesOf`), DV del NIT (`nitDV`), numeración (`nextDocNumber`), CUDE/CUFE demo (`demoCode`), contenido de la tirilla (`ticketBlocks`), HTML, QR, impresión, PDF y WhatsApp |
| `app.js` | Datos de ejemplo con IVA, emisor y clientes; `saleWizard` con paso Cliente; `createSale(d, items, method, extra)`; `receiptModal`; acciones `rcpt-*`; ventas abribles en Caja; IVA al crear producto; `feCard()` en Configuración; firma Kuantis; `DBV` 2 → 3 |
| `styles.css` | Firma Kuantis, comprobante, tirilla de 80 mm, estilos de impresión y avisos arriba cuando hay un modal abierto |
| `index.html` | Carga `vendor/qrcode.js` y `pos.js` antes de `app.js` |
| `sw.js` | Caché `kpym-v1` → `kpym-v2` y archivos nuevos para uso sin conexión |
| `vendor/jspdf.umd.min.js` | jsPDF 4.2.1 (MIT). Se carga solo al generar un PDF |
| `vendor/qrcode.js` | qrcode-generator 2.0.4 (MIT), por Kazuhiko Arase |
| `vendor/LICENSE-jspdf.txt` | Licencia de jsPDF |
| `icons/kuantis-k-128.png` | Logo oficial de Kuantis, recortado y optimizado (13 KB) |
| `docs/ventas-pos/*` | Esta documentación y las capturas |

## 5. Cambios funcionales
- **Paso Cliente:** "Consumidor final" (con celular opcional para enviar la tirilla) o "Cliente identificado" (CC, NIT con DV automático, CE, Pasaporte o TI; nombre, correo, celular y responsabilidad de IVA). Incluye la opción "El cliente pide factura electrónica" y los clientes recientes.
- **Confirmar:** muestra cliente, documento y número que se va a emitir, subtotal sin IVA, IVA por tarifa, total, recibido y cambio.
- **Venta registrada:** resumen, Imprimir tirilla, Descargar PDF, envío por WhatsApp (con validación del celular), vista previa de la tirilla y botón Nueva venta.
- **Caja:** cada venta del turno muestra su número fiscal y el cliente, y abre su tirilla.
- **Cobrar cita:** genera la tirilla con el nombre y el celular del cliente de la cita.

## 6. Riesgos identificados y mitigación

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Al subir `DBV` se reinician los datos de ejemplo en los navegadores que ya abrieron la demo | Bajo (es una demo) | Es el comportamiento previsto para cargar los datos nuevos |
| Caché del service worker: los usuarios podrían ver la versión anterior | Medio | `kpym-v2` y estrategia "red primero". **Subir la versión en cada publicación** |
| El cliente creería que la tirilla tiene validez fiscal | Alto | Marca roja "DEMO · SIN VALIDEZ FISCAL" en la tirilla, el PDF y el QR; aviso en Configuración |
| WhatsApp no adjunta el PDF en el computador | Medio | Se descarga el PDF y se explica en pantalla; envío automático con la API Business en fase futura |
| El navegador bloquea la ventana de WhatsApp | Bajo | Se abre dentro de la misma acción del usuario; si se bloquea, el PDF ya quedó descargado |
| jsPDF pesa 420 KB | Bajo | Se carga solo al pedir el PDF y se precarga al abrir el comprobante. El PDF resultante pesa ~30 KB |
| El Estado de resultados cuenta el IVA como ingreso | Medio | Documentado como hallazgo A3 para la fase 2 |

## 7. Casos de prueba

**Ejecutados (navegador automático, sin errores en consola):**

| # | Caso | Resultado |
|---|---|---|
| 1 | Venta con cliente identificado sin datos → error de documento | ✅ |
| 2 | Tipo NIT → la etiqueta cambia a "Razón social" y calcula DV (900123456 → 8) | ✅ |
| 3 | Factura electrónica sin correo → error | ✅ |
| 4 | Venta completa con factura en efectivo ($30.000 recibidos) → FE-180, cambio $7.600, IVA por tarifa correcto | ✅ |
| 5 | Descargar PDF → archivo `FE-180-panaderia-la-espiga.pdf` de ~30 KB, 1 página de 80 mm | ✅ |
| 6 | WhatsApp en computador → descarga el PDF, abre wa.me con texto y número 57…, registra "Enviada a las…" | ✅ |
| 7 | WhatsApp en celular (menú Compartir) → comparte el PDF y el texto | ✅ |
| 8 | Imprimir → tirilla en el área de impresión; PDF de impresión de 80 mm sin el resto de la app | ✅ |
| 9 | Reabrir una venta desde Caja → muestra su tirilla | ✅ |
| 10 | Celular inválido (12345) → error | ✅ |
| 11 | Prefijo inválido en Configuración ("POS-XX") → se rechaza y conserva "POS" | ✅ |
| 12 | Cobrar una cita → tirilla con el cliente de la cita | ✅ |
| 13 | Producto nuevo con IVA 5 % → visible en Inventario | ✅ |
| 14 | Recorrido de todas las páginas con los 5 usuarios → sin errores, firma Kuantis visible | ✅ |

**Recomendados (manuales, en equipos reales):**
- Android con Chrome e iPhone con Safari: compartir a WhatsApp y verificar que el PDF llegue al chat.
- Impresora térmica de 80 mm: papel de 80 mm, márgenes mínimos y escala 100 %.
- Leer el QR con la cámara: debe mostrar los datos de la venta y "SIN VALIDEZ FISCAL".
- Modo sin conexión (app instalada): abrir, vender y descargar el PDF.
- Cambiar la resolución en Configuración y verificar el siguiente número en la venta.

## 8. Resultado esperado
Cualquier usuario de la demo vende en 4 pasos y, al confirmar, tiene en pantalla una tirilla fiscalmente completa (marcada como demo) que puede imprimir, descargar en PDF o enviar por WhatsApp. El negocio ve en Configuración todo lo que necesitará para la facturación electrónica real, y cada pantalla muestra que el producto fue creado por kuantisdev.
